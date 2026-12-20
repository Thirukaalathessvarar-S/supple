import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Order } from './schema/order.schema.js';
import { Cart } from '../cart/schema/cart.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { User } from '../user/schema/user.schema.js';
import { finalPrice } from '../common/utils/finalPrice.js';
import { PincodeService } from '../pincode/pincode.service.js';
import { deliveryFeeFor, deliveryWindow, expectedDeliveryDate } from '../common/utils/deliveryOptions.js';
import { createOrderDto } from './dto/createOrder.dto.js';
import { checkPromoDto } from './dto/checkPromo.dto.js';
import { checkOwner } from '../common/utils/checkOwner.js';
import { istDay } from '../common/utils/istDay.js';
import { NotificationService } from '../notification/notification.service.js';
import { PromoService } from '../promo/promo.service.js';
import { SettingService } from '../setting/setting.service.js';
import { ShopperNotificationService } from '../shopper-notification/shopper-notification.service.js';
import { round2 } from '../common/utils/round2.js';
import { maxPointsPerOrder, pointsFor, rupeesPerPointSpent } from '../common/utils/rewardPoints.js';
import { RewardPointService } from './reward-point.service.js';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';
import { orderEmail, OrderEmailKind } from '../mail/OrderEmail.js';
import { orderNumber, orderUpdateText, openOrderStatuses, firstOrderNumber } from '../common/utils/orderNumber.js';
import { Counter } from './schema/counter.schema.js';
import { OrderLock, orderLockSeconds } from './schema/orderLock.schema.js';
import { cancelReasonText } from '../common/utils/cancelReasons.js';
import { updateOrderStatusDto } from './dto/updateOrderStatus.dto.js';

// the statuses each status can move to
// packed and out for delivery can be skipped , an order never goes back
export const orderSteps: { [status: string]: string[] } = {
    placed: ['packed', 'shipped', 'cancelled'],
    packed: ['shipped', 'cancelled'],
    shipped: ['out_for_delivery', 'delivered', 'cancelled'],
    out_for_delivery: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
};

// one key for a shopper and the items and quantities they order , in any order
function lockKey(userId: string, items: { product: any; quantity: number }[]) {
    return `${String(userId)}|${items.map((item) => `${String(item.product)}:${item.quantity}`).sort().join(',')}`;
}

@Injectable()
export class OrderService implements OnModuleInit {
    constructor(
        @InjectModel(Order.name) private orderModel: any,
        @InjectModel(Cart.name) private cartModel: any,
        @InjectModel(Product.name) private productModel: any,
        @InjectModel(User.name) private userModel: any,
        @InjectModel(Counter.name) private counterModel: any,
        @InjectModel(OrderLock.name) private orderLockModel: any,
        private notificationService: NotificationService,
        private promoService: PromoService,
        private settingService: SettingService,
        private rewardPoints: RewardPointService,
        private shopperNotificationService: ShopperNotificationService,
        private mailer: Mailer,
        private config: ConfigService,
        private pincodeService: PincodeService,
    ) {}

    // orders placed before short numbers get one , oldest first , then new orders carry on after them
    // this writes to every such order once , the next start finds none left
    async onModuleInit() {
        try {
            const missing = await this.orderModel.find({ orderNumber: { $exists: false } }).select('_id').sort({ createdAt: 1, _id: 1 }).lean();
            for (const order of missing) {
                await this.orderModel.updateOne({ _id: order._id, orderNumber: { $exists: false } }, { $set: { orderNumber: await this.nextOrderNumber() } });
            }
        }
        catch {
            // a failed backfill never stops the server , those orders show the id until the next start
        }
    }

    // the next short number , atomic so two orders never share one
    private async nextOrderNumber() {
        const counter = await this.counterModel.findOneAndUpdate({ key: 'order' }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
        return firstOrderNumber - 1 + counter.seq;
    }

    // a cancelled order no longer blocks the same items being ordered again
    private async freeLock(order: any) {
        await this.orderLockModel.deleteOne({ key: lockKey(order.user, order.items) }).catch(() => {});
    }

    async restoreStock(items: { product: any; quantity: number }[]) {
        for (const item of items) {
            // the stock before the $inc tells if this cancel brings the product back in stock
            const before = await this.productModel.findOneAndUpdate({ _id: item.product }, { $inc: { stock: item.quantity } }, { returnDocument: 'before' }).select('title stock');
            // a failed notification never fails the cancel
            if (before && (before.stock ?? 0) <= 0 && item.quantity > 0) {
                await this.shopperNotificationService.notifyBackInStock(before).catch(() => {});
            }
        }
    }

    // the lines and the money for them , the prices come from the server , never from the body
    private async buildLines(dto: { buyNow?: { productId: string; quantity: number }; items?: { productId: string; quantity: number }[] }, userId: string) {
        // buy now orders one product , items orders the products chosen at checkout , neither orders the whole cart
        let lines: { product: any; quantity: number }[];
        if (dto.buyNow) {
            const product = await this.productModel.findById(dto.buyNow.productId).select('title images price discount stock');
            if (!product) {
                throw new BadRequestException('Product not found');
            }
            lines = [{ product, quantity: dto.buyNow.quantity }];
        }
        else if (dto.items) {
            const products = await this.productModel.find({ _id: { $in: dto.items.map((item) => item.productId) } }).select('title images price discount stock');
            lines = dto.items.map((item) => ({ product: products.find((product: any) => product._id.toString() === item.productId), quantity: item.quantity }));
            if (lines.some((line) => !line.product)) {
                throw new BadRequestException('Product not found');
            }
        }
        else {
            const cart = await this.cartModel.findOne({ user: userId }).populate('items.product', 'title images price discount stock');
            lines = (cart?.items ?? []).filter((item: any) => item.product).map((item: any) => ({ product: item.product, quantity: item.quantity }));
            if (lines.length === 0) {
                throw new BadRequestException('Your cart is empty');
            }
        }

        const items = lines.map((item: any) => ({
            product: item.product._id,
            title: item.product.title,
            image: item.product.images?.[0] ?? '',
            price: finalPrice(item.product.price, item.product.discount),      // the discounted price is what is paid
            quantity: item.quantity,
        }));
        const subtotal = round2(items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0));
        return { lines, items, subtotal };
    }

    async placeOrder(dto: createOrderDto, currentUser: { userId: string; role: string }) {
        // before anything is read or taken , an order to a pin code we do not deliver to goes no further
        await this.pincodeService.check(dto.address.pincode, dto.address.state);
        const built = await this.buildLines(dto, currentUser.userId);

        // the same items from the same shopper a few minutes ago is a double tap , not a second order
        // the lock is one insert with a unique key , so of two taps at once only one gets through
        const key = lockKey(currentUser.userId, built.items);
        try {
            await this.orderLockModel.create({ key });
        }
        catch (err: any) {
            if (err?.code !== 11000) {
                throw err;
            }
            const recent = await this.orderModel.find({ user: currentUser.userId, status: { $ne: 'cancelled' }, createdAt: { $gte: new Date(Date.now() - orderLockSeconds * 1000) } }).sort({ createdAt: -1 }).select('items orderNumber').lean();
            const twin = recent.find((order: any) => lockKey(currentUser.userId, order.items) === key);
            throw new ConflictException(twin ? `You placed this same order a few minutes ago (#${orderNumber(twin._id, twin.orderNumber)}). Check your orders before ordering again.` : 'This order is already being placed. Check your orders in a moment.');
        }

        // any failure frees the lock , so the shopper can try again straight away
        try {
            return await this.placeLocked(dto, currentUser, built);
        }
        catch (err) {
            await this.orderLockModel.deleteOne({ key }).catch(() => {});
            throw err;
        }
    }

    // the order itself , only one request for the same items gets here at a time
    private async placeLocked(dto: createOrderDto, currentUser: { userId: string; role: string }, { lines, items, subtotal }: { lines: { product: any; quantity: number }[]; items: any[]; subtotal: number }) {

        // the receiver's name from the address , the account name when it has none
        const buyer = await this.userModel.findById(currentUser.userId);
        if (!buyer) {
            throw new NotFoundException('User not found');
        }

        // the code is checked before any stock moves
        const promoUse = dto.promoCode ? await this.promoService.check(dto.promoCode, currentUser.userId, subtotal) : null;

        // read before any stock moves , so a failed read can not leave stock taken
        const freeDeliveryFrom = await this.settingService.freeDeliveryFrom();
        const standardFee = await this.settingService.deliveryFee();
        const codLimit = dto.paymentMethod === 'cod' ? await this.settingService.codLimit() : 0;
        const usablePoints = (dto.pointsToUse ?? 0) > 0 ? await this.rewardPoints.usable(currentUser.userId) : 0;

        // stock only goes down when enough is left , so two orders can't sell the same last piece
        const taken: { product: any; quantity: number }[] = [];
        for (const item of lines) {
            const result = await this.productModel.updateOne(
                { _id: item.product._id, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
            );
            if (result.modifiedCount === 0) {
                await this.restoreStock(taken);
                throw new BadRequestException(`Only ${item.product.stock ?? 0} of ${item.product.title} left in stock`);
            }
            taken.push({ product: item.product._id, quantity: item.quantity });
        }

        // the fee and the date come from the server's delivery options , the client only picks one
        const deliveryOption = dto.deliveryOption ?? 'standard';
        const discount = promoUse?.discount ?? 0;
        // free delivery is decided on the amount after the promo discount
        const deliveryFee = deliveryFeeFor(deliveryOption, round2(subtotal - discount), freeDeliveryFrom, standardFee);
        // the shopper picks how many , it is lowered to the points they have , the order limit , and what the items still cost after the promo , delivery is not paid with points
        const pointsUsed = Math.max(0, Math.min(dto.pointsToUse ?? 0, usablePoints, maxPointsPerOrder, Math.floor((round2(subtotal - discount)) / rupeesPerPointSpent)));
        const pointsDiscount = pointsUsed * rupeesPerPointSpent;
        const total = round2(subtotal - discount - pointsDiscount + deliveryFee);
        // a big cash order is a risk the shop does not take , the shopper pays online instead
        if (codLimit > 0 && total > codLimit) {
            await this.restoreStock(taken);
            throw new BadRequestException(`Cash on delivery is available on orders up to ₹${codLimit.toLocaleString('en-IN')} , please pay online`);
        }
        const expectedDelivery = expectedDeliveryDate(new Date(), dto.address.pincode);
        // the points follow what was paid for the items , so no delivery fee , and the promo and the spent points are taken off
        const pointsEarned = pointsFor(subtotal - discount - pointsDiscount);

        // the last use can go to someone else between the check and now
        if (promoUse && !(await this.promoService.take(promoUse.promo._id))) {
            await this.restoreStock(taken);
            throw new BadRequestException('This promo code is no longer available');
        }

        // the points are taken from the batches now , any failure after this gives them back
        let pointsSources: { batch: any; points: number }[] = [];
        if (pointsUsed > 0) {
            try {
                pointsSources = await this.rewardPoints.spend(currentUser.userId, pointsUsed);
            }
            catch (err) {
                await this.restoreStock(taken);
                if (promoUse) {
                    await this.promoService.release(promoUse.promo.code);
                }
                throw err;
            }
        }

        let order;
        try {
            order = await this.orderModel.create({ orderNumber: await this.nextOrderNumber(), user: currentUser.userId, items, address: { ...dto.address, name: dto.address.name || buyer.name }, paymentMethod: dto.paymentMethod, deliveryOption, deliveryFee, subtotal, promoCode: promoUse?.promo.code ?? '', discount, pointsUsed, pointsDiscount, pointsSources, total, expectedDelivery, pointsEarned });
        }
        catch (err) {
            await this.restoreStock(taken);
            await this.rewardPoints.refund(pointsSources);
            if (promoUse) {
                await this.promoService.release(promoUse.promo.code);
            }
            throw err;
        }
        // buy now leaves the cart as it was , items takes out only the ordered products , no list empties it
        if (dto.items) {
            await this.cartModel.updateOne({ user: currentUser.userId }, { $pull: { items: { product: { $in: dto.items.map((item) => item.productId) } } } });
        }
        else if (!dto.buyNow) {
            await this.cartModel.updateOne({ user: currentUser.userId }, { $set: { items: [] } });
        }

        // a failed notification never fails the order
        const count = items.reduce((sum: number, item: any) => sum + item.quantity, 0);
        const amount = total.toLocaleString('en-IN', { maximumFractionDigits: 0 });
        await this.notificationService.create({ type: 'order', order: order._id, user: currentUser.userId, message: `${buyer.name} placed an order of ₹${amount} (${count} ${count === 1 ? 'item' : 'items'})${promoUse ? `, code ${promoUse.promo.code}` : ''}` }).catch(() => {});
        // not awaited , placing the order should not wait on gmail
        void this.emailOrder(order, 'placed');

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: order,
            message: 'order placed',
        };
    }

    // what a code would take off , nothing is used up
    async checkPromo(dto: checkPromoDto, currentUser: { userId: string; role: string }) {
        const { subtotal } = await this.buildLines(dto, currentUser.userId);
        const { promo, discount } = await this.promoService.check(dto.code, currentUser.userId, subtotal);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { code: promo.code, description: promo.description, subtotal, discount },
        };
    }

    // nothing is saved , the date is worked out from the pincode alone
    estimateDelivery(pincode: string) {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { pincode, ...deliveryWindow(new Date(), pincode) },
        };
    }

    async findMine(currentUser: { userId: string; role: string }) {
        const orders = await this.orderModel.find({ user: currentUser.userId }).sort({ createdAt: -1 });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: orders,
        };
    }

    async findAll() {
        const orders = await this.orderModel.find().sort({ createdAt: -1 }).populate('user', 'name email');
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: orders,
        };
    }

    // money taken today (india time) , cancelled orders don't count , yesterday for comparison
    async todayStats() {
        const today = istDay(new Date());
        const yesterdayStart = new Date(today.start.getTime() - 24 * 60 * 60 * 1000);
        const sumOf = (from: Date, to: Date) => [
            { $match: { createdAt: { $gte: from, $lt: to } } },
            { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
        ];
        const [stats] = await this.orderModel.aggregate([
            { $match: { createdAt: { $gte: yesterdayStart, $lt: today.end }, status: { $ne: 'cancelled' } } },
            { $facet: { today: sumOf(today.start, today.end), yesterday: sumOf(yesterdayStart, today.start) } },
        ]);
        // no orders gives no group , so it reads as 0
        const round2 = (value: number) => Math.round((value ?? 0) * 100) / 100;
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: {
                date: today.date,
                revenue: round2(stats.today[0]?.revenue),
                orders: stats.today[0]?.orders ?? 0,
                yesterdayRevenue: round2(stats.yesterday[0]?.revenue),
            },
        };
    }

    async findOne(id: string, currentUser: { userId: string; role: string }) {
        const order = await this.orderModel.findById(id);
        if (!order) {
            throw new NotFoundException('Order not found');
        }
        checkOwner(currentUser, order.user?.toString());
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: order,
        };
    }

    async updateStatus(id: string, { status, cancelReason, courier, trackingNumber }: updateOrderStatusDto) {
        const found = await this.orderModel.findById(id);
        if (!found) {
            throw new NotFoundException('Order not found');
        }
        // an order only moves forward , delivered and cancelled are final
        if (found.status === status) {
            // a delivered order whose points failed to credit gets them on the next try , the flag stops a second payment
            if (status === 'delivered') {
                await this.creditPoints(found);
            }
            return { success: true, statusCode: HttpStatus.OK, data: found, message: 'status updated' };
        }
        const nextSteps = orderSteps[found.status] ?? [];
        if (!nextSteps.includes(status)) {
            throw new BadRequestException(`A ${found.status} order can not be changed to ${status}`);
        }
        if (status === 'cancelled') {
            await this.freeLock(found);
            await this.restoreStock(found.items);
            if (found.promoCode) {
                await this.promoService.release(found.promoCode);
            }
            await this.rewardPoints.refund(found.pointsSources ?? []);
        }

        // each step keeps its date , so the shopper's timeline can show when it happened
        const stamps: { [status: string]: object } = {
            packed: { packedAt: new Date() },
            out_for_delivery: { outForDeliveryAt: new Date() },
            shipped: { shippedAt: new Date(), courier: courier ?? '', trackingNumber: trackingNumber ?? '' },
            delivered: { deliveredAt: new Date() },
            cancelled: { cancelledAt: new Date(), cancelledBy: 'store', cancelReason: cancelReason ?? 'other' },
        };
        const order = await this.orderModel.findByIdAndUpdate(id, { status, ...stamps[status] }, {returnDocument: 'after'});
        if (status === 'shipped' || status === 'cancelled') {
            void this.emailOrder(order, status);
        }
        // a failed notification never fails the status change
        const why = status === 'cancelled' ? cancelReasonText[cancelReason ?? 'other'] ?? '' : '';
        await this.shopperNotificationService.notifyOrderUpdate(found.user, found._id, 'order', `Your order #${orderNumber(found._id, found.orderNumber)} ${orderUpdateText[status]}${why}`).catch(() => {});
        if (status === 'delivered') {
            await this.creditPoints(order);
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: order,
            message: 'status updated',
        };
    }

    // the order is flagged first and only the request that flags it pays , so the points go in once
    private async creditPoints(order: any) {
        if (!order.pointsEarned || order.pointsEarned <= 0) {
            return;
        }
        const claimed = await this.orderModel.findOneAndUpdate({ _id: order._id, pointsCredited: { $ne: true } }, { pointsCredited: true });
        if (!claimed) {
            return;
        }
        try {
            await this.rewardPoints.credit(order);
        }
        catch (err) {
            // the flag goes back , so marking it delivered again can still pay
            await this.orderModel.updateOne({ _id: order._id }, { pointsCredited: false });
            throw err;
        }
    }

    // credited points are the batches that have not expired , pending ones are on orders that are not delivered or cancelled yet
    async findPoints(currentUser: { userId: string; role: string }) {
        const { usable, next, expiries } = await this.rewardPoints.summary(currentUser.userId);
        const open = await this.orderModel.find({ user: currentUser.userId, status: { $in: openOrderStatuses } }).select('pointsEarned');
        const pending = open.reduce((sum: number, order: any) => sum + (order.pointsEarned ?? 0), 0);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { credited: usable, pending, nextExpiry: next, expiries },
        };
    }

    async cancelOrder(id: string, currentUser: { userId: string; role: string }) {
        const found = await this.orderModel.findById(id);
        if (!found) {
            throw new NotFoundException('Order not found');
        }
        checkOwner(currentUser, found.user?.toString());
        // the shopper can cancel until the parcel leaves with the courier
        // the status is checked inside the update , so of two cancels at once only one puts the stock back
        const order = await this.orderModel.findOneAndUpdate(
            { _id: id, status: { $in: ['placed', 'packed'] } },
            { status: 'cancelled', cancelledAt: new Date(), cancelledBy: 'shopper' },
            { returnDocument: 'after' },
        );
        if (!order) {
            // read again , a second tap finds it cancelled by the first
            const now = await this.orderModel.findById(id).select('status').lean();
            throw new BadRequestException(now?.status === 'cancelled' ? 'This order is already cancelled' : 'This order has left the store and can no longer be cancelled');
        }

        await this.freeLock(order);
        await this.restoreStock(order.items);
        if (order.promoCode) {
            await this.promoService.release(order.promoCode);
        }
        await this.rewardPoints.refund(order.pointsSources ?? []);
        void this.emailOrder(order, 'cancelled');
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: order,
            message: 'order cancelled',
        };
    }

    // emails the buyer about their order , the address is read now so a changed email still gets it , a failed email never fails the order
    private async emailOrder(order: any, kind: OrderEmailKind) {
        try {
            const buyer = await this.userModel.findById(order.user).select('name email');
            if (!buyer?.email) {
                return;
            }
            const mail = await orderEmail(kind, buyer.name, order, this.config.get<string>('SHOP_URL', 'http://localhost:5173'));
            await this.mailer.send({ to: buyer.email, subject: mail.subject, html: mail.html });
        }
        catch {
            // a failed email must never fail the order
        }
    }
}
