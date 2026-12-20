import { BadRequestException, ConflictException, ForbiddenException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ReturnRequest } from './schema/return-request.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { User } from '../user/schema/user.schema.js';
import { OrderService } from '../order/order.service.js';
import { RewardPointService } from '../order/reward-point.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { ShopperNotificationService } from '../shopper-notification/shopper-notification.service.js';
import { orderNumber } from '../common/utils/orderNumber.js';
import { createReturnRequestDto } from './dto/createReturnRequest.dto.js';
import { updateReturnRequestStatusDto } from './dto/updateReturnRequestStatus.dto.js';
import { returnWindowDays, shopFaultReasons } from '../common/utils/returnPolicy.js';
import { round2 } from '../common/utils/round2.js';

const DAY = 24 * 60 * 60 * 1000;

// a rejected or cancelled request gives its items back , every other status still holds them
const releasedStatuses = ['rejected', 'cancelled'];

// the status each admin step starts from
const stepFrom: { [status: string]: string } = {
    approved: 'requested',
    rejected: 'requested',
    received: 'approved',
    refunded: 'received',
};

type CurrentUser = { userId: string; role: string };

@Injectable()
export class ReturnRequestService {
    constructor(
        @InjectModel(ReturnRequest.name) private returnModel: any,
        @InjectModel(Order.name) private orderModel: any,
        @InjectModel(User.name) private userModel: any,
        private orderService: OrderService,
        private rewardPoints: RewardPointService,
        private notificationService: NotificationService,
        private shopperNotification: ShopperNotificationService,
    ) {}

    // the last day a return can be asked , it counts from the delivery
    private deadlineOf(order: any) {
        const deliveredAt: Date = order.deliveredAt ?? order.updatedAt;
        return new Date(new Date(deliveredAt).getTime() + returnWindowDays * DAY);
    }

    // the units of each product already inside a return that is still alive
    private async returnedUnits(orderId: string) {
        const requests = await this.returnModel.find({ order: orderId, status: { $nin: releasedStatuses } }).select('items');
        const units = new Map<string, number>();
        for (const request of requests) {
            for (const item of request.items) {
                const key = item.product.toString();
                units.set(key, (units.get(key) ?? 0) + item.quantity);
            }
        }
        return units;
    }

    // only the shopper who placed the order , an admin does not return for them
    private async ownedOrder(orderId: string, currentUser: CurrentUser) {
        const order = await this.orderModel.findById(orderId);
        if (!order) {
            throw new NotFoundException('Order not found');
        }
        if (order.user?.toString() !== currentUser.userId) {
            throw new ForbiddenException('This is not available for your account');
        }
        return order;
    }

    // why a return can not be asked on this order right now , null means it can
    private blockReason(order: any) {
        if (order.status !== 'delivered') {
            return 'Only a delivered order can be returned';
        }
        if (Date.now() > this.deadlineOf(order).getTime()) {
            return `The ${returnWindowDays} day return window has closed`;
        }
        return null;
    }

    // the order page asks this to show or hide the return button and to fill the item picker
    async getEligibility(orderId: string, currentUser: CurrentUser) {
        const order = await this.ownedOrder(orderId, currentUser);
        const returned = await this.returnedUnits(orderId);
        const items = order.items.map((item: any) => {
            const already = returned.get(item.product.toString()) ?? 0;
            return {
                product: item.product,
                title: item.title,
                image: item.image,
                price: item.price,
                bought: item.quantity,
                returned: already,
                available: Math.max(0, item.quantity - already),
            };
        });
        const reason = this.blockReason(order) ?? (items.every((item: any) => item.available === 0) ? 'Every item of this order is already in a return' : null);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { eligible: reason === null, reason, deadline: this.deadlineOf(order), items },
        };
    }

    // each request carries its order's short number , so shoppers and the store read SUP-10001 and not an id
    private async withOrderNumbers(found: any[]) {
        const requests = found.filter((request) => request);
        const orders = await this.orderModel.find({ _id: { $in: requests.map((request) => request.order) } }).select('orderNumber').lean();
        return requests.map((request) => ({
            ...request.toObject(),
            orderNumber: orders.find((order: any) => String(order._id) === String(request.order))?.orderNumber ?? null,
        }));
    }

    async getMine(currentUser: CurrentUser) {
        const data = await this.withOrderNumbers(await this.returnModel.find({ user: currentUser.userId }).sort({ createdAt: -1 }));
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data,
        };
    }

    async getAll() {
        const data = await this.withOrderNumbers(await this.returnModel.find().sort({ createdAt: -1 }).populate('user', 'name email'));
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data,
        };
    }

    async createReturnRequest({ orderId, items, reason, note }: createReturnRequestDto, currentUser: CurrentUser) {
        const order = await this.ownedOrder(orderId, currentUser);
        const blocked = this.blockReason(order);
        if (blocked) {
            throw new BadRequestException(blocked);
        }

        const asked = new Set<string>();
        for (const item of items) {
            if (asked.has(item.productId)) {
                throw new BadRequestException('A product can be listed only once');
            }
            asked.add(item.productId);
        }

        // every line is read from the order , so a price or title from the browser is never trusted
        const returned = await this.returnedUnits(orderId);
        const lines = items.map((wanted) => {
            const bought = order.items.find((item: any) => item.product.toString() === wanted.productId);
            if (!bought) {
                throw new BadRequestException('A product you picked is not in this order');
            }
            const available = bought.quantity - (returned.get(wanted.productId) ?? 0);
            if (wanted.quantity > available) {
                throw new BadRequestException(`Only ${Math.max(0, available)} of ${bought.title} can still be returned`);
            }
            return { product: bought.product, title: bought.title, image: bought.image, price: bought.price, quantity: wanted.quantity };
        });

        const fullOrder = lines.length === order.items.length && lines.every((line) => {
            const bought = order.items.find((item: any) => item.product.toString() === line.product.toString());
            return bought.quantity === line.quantity;
        });

        // the promo and the points took money off the whole order , a returned line gets its share of that back off
        const linesTotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
        const orderTotal = order.items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
        const taken = (order.discount ?? 0) + (order.pointsDiscount ?? 0);
        let refundAmount = linesTotal - (orderTotal > 0 ? taken * (linesTotal / orderTotal) : 0);
        // a full return caused by the shop gives the delivery fee back too
        if (fullOrder && shopFaultReasons.includes(reason)) {
            refundAmount += order.deliveryFee ?? 0;
        }
        refundAmount = Math.max(0, round2(refundAmount));

        const created = await this.returnModel.create({ user: currentUser.userId, order: orderId, items: lines, reason, note: note ?? '', fullOrder, refundAmount });

        // two requests at the same moment can both pass the check above , the later one is taken back
        const after = await this.returnedUnits(orderId);
        const over = order.items.some((item: any) => (after.get(item.product.toString()) ?? 0) > item.quantity);
        if (over) {
            await this.returnModel.deleteOne({ _id: created._id });
            throw new ConflictException('Those items are already in another return');
        }

        const buyer = await this.userModel.findById(currentUser.userId).select('name');
        const count = lines.reduce((sum, line) => sum + line.quantity, 0);
        await this.notificationService.create({
            type: 'return',
            order: orderId,
            returnRequest: created._id,
            user: currentUser.userId,
            message: `${buyer?.name ?? 'A shopper'} asked to return ${count} ${count === 1 ? 'item' : 'items'} (${reason.replace(/_/g, ' ')}), refund ₹${refundAmount}`,
        }).catch(() => {});

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: (await this.withOrderNumbers([created]))[0],
            message: 'return requested',
        };
    }

    async cancelReturnRequest(id: string, currentUser: CurrentUser) {
        const found = await this.returnModel.findById(id);
        if (!found) {
            throw new NotFoundException('Return request not found');
        }
        if (found.user?.toString() !== currentUser.userId) {
            throw new ForbiddenException('This is not available for your account');
        }
        // the status is checked inside the update , so an admin approving at the same moment can not be undone
        const data = await this.returnModel.findOneAndUpdate({ _id: id, status: 'requested' }, { status: 'cancelled' }, { returnDocument: 'after' });
        if (!data) {
            throw new BadRequestException('Only a request that is still waiting can be cancelled');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: (await this.withOrderNumbers([data]))[0],
            message: 'return request cancelled',
        };
    }

    async updateStatus(id: string, { status, adminNote, restock, pickupDate }: updateReturnRequestStatusDto) {
        const set: any = { status };
        // a rejection always has one , the schema makes it required
        if (adminNote) {
            set.adminNote = adminNote;
        }
        if (status === 'received') {
            set.restock = restock === true;
        }
        if (status === 'approved') {
            set.pickupDate = pickupDate ?? '';
        }
        if (status === 'refunded') {
            set.refundedAt = new Date();
        }

        // the step is claimed first and only the request that claims it runs the side effects , so stock and points move once
        const claimed = await this.returnModel.findOneAndUpdate({ _id: id, status: stepFrom[status] }, set, { returnDocument: 'before' });
        if (!claimed) {
            const found = await this.returnModel.findById(id).select('status');
            if (!found) {
                throw new NotFoundException('Return request not found');
            }
            throw new BadRequestException(`A ${found.status} request can not be changed to ${status}`);
        }

        try {
            if (status === 'received' && restock === true) {
                await this.orderService.restoreStock(claimed.items);
            }
            if (status === 'refunded' && claimed.fullOrder) {
                // the points the shopper spent on a fully returned order go back to the batches they came from
                const order = await this.orderModel.findById(claimed.order).select('pointsSources');
                await this.rewardPoints.refund(order?.pointsSources ?? []);
            }
        }
        catch (err) {
            // the step goes back , so the admin can try it again
            await this.returnModel.updateOne({ _id: id }, { status: claimed.status, adminNote: claimed.adminNote, restock: claimed.restock, $unset: { refundedAt: 1 } });
            throw err;
        }

        const parent = await this.orderModel.findById(claimed.order).select('orderNumber').lean();
        const number = orderNumber(claimed.order, parent?.orderNumber);
        const texts = {
            approved: claimed.status === 'requested' && pickupDate ? `Your return for order #${number} is approved , a courier will pick up the items on ${new Date(pickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : `Your return for order #${number} is approved , please send the items back`,
            rejected: `Your return for order #${number} was not approved`,
            received: `We received the returned items for order #${number}`,
            refunded: `Your refund of ₹${claimed.refundAmount} for order #${number} is done`,
        };
        // a failed notification never fails the status change
        await this.shopperNotification.notifyOrderUpdate(claimed.user, claimed.order, 'return', texts[status]).catch(() => {});

        const data = await this.returnModel.findById(id).populate('user', 'name email');
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: (await this.withOrderNumbers([data]))[0],
            message: 'status updated',
        };
    }
}
