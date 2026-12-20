import { BadRequestException, HttpStatus, Injectable, MessageEvent, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Observable, Subject } from 'rxjs';
import { ShopperNotification } from './schema/shopperNotification.schema.js';
import { Wishlist } from '../wishlist/schema/wishlist.schema.js';
import { StockAlert } from './schema/stockAlert.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { restockEmail } from '../mail/RestockEmail.js';

@Injectable()
export class ShopperNotificationService {
    constructor(
        @InjectModel(ShopperNotification.name) private shopperNotificationModel: any,
        @InjectModel(Wishlist.name) private wishlistModel: any,
        @InjectModel(StockAlert.name) private stockAlertModel: any,
        @InjectModel(Product.name) private productModel: any,
        private jwtService: JwtService,
        private mailer: Mailer,
        private config: ConfigService,
    ) {}

    // every open stream , by user id , one entry per open tab
    private streams = new Map<string, Subject<MessageEvent>[]>();

    async userFromToken(token: string) {
        try {
            const payload = await this.jwtService.verifyAsync(token);
            return payload.userId as string;
        }
        catch {
            throw new UnauthorizedException('Invalid or expired token');
        }
    }

    // only new ones are sent , the shop loads the unread count and the list by itself
    connect(userId: string, signal: AbortSignal): Observable<MessageEvent> {
        const live = new Subject<MessageEvent>();
        const tabs = this.streams.get(userId) ?? [];
        tabs.push(live);
        this.streams.set(userId, tabs);

        const disconnect = () => {
            const left = (this.streams.get(userId) ?? []).filter((tab) => tab !== live);
            if (left.length === 0) {
                this.streams.delete(userId);
            }
            else {
                this.streams.set(userId, left);
            }
            live.complete();
        };
        signal.addEventListener('abort', disconnect, { once: true });
        return live.asObservable();
    }

    push(userId: string, notification: any) {
        for (const tab of this.streams.get(userId) ?? []) {
            tab.next({ id: notification._id.toString(), data: notification });
        }
    }

    // called by ProductService and OrderService when a product's stock goes from 0 to more than 0
    // wishlist shoppers and "notify me" shoppers both get it , a shopper in both gets one
    async notifyBackInStock(product: { _id: any; title: string }) {
        const [wishlists, alerts] = await Promise.all([
            this.wishlistModel.find({ products: product._id }).select('user'),
            // name and email come along for the "notify me" email , a deleted shopper comes back as null
            this.stockAlertModel.find({ product: product._id }).populate('user', 'name email'),
        ]);
        const alertUsers = alerts.map((alert: any) => alert.user).filter(Boolean);
        const users = [...wishlists.map((wishlist: any) => wishlist.user), ...alertUsers.map((user: any) => user._id)];
        await this.notifyUsers(users, product._id, 'restock', `${product.title} is back in stock`);
        // not awaited , the admin's save should not wait on gmail
        void this.emailRestock(alertUsers, product._id);
        // a "notify me" is used once , only the alerts read above are removed
        if (alerts.length > 0) {
            await this.stockAlertModel.deleteMany({ _id: { $in: alerts.map((alert: any) => alert._id) } });
        }
    }

    // one email per "notify me" shopper , a failed email never stops the others
    private async emailRestock(users: { name: string; email: string }[], productId: any) {
        if (users.length === 0) {
            return;
        }
        try {
            const product = await this.productModel.findById(productId).select('title images');
            const shopUrl = this.config.get<string>('SHOP_URL', 'http://localhost:5173');
            await Promise.allSettled(users.map(async (user) => {
                const mail = await restockEmail(user.name, product, shopUrl);
                return this.mailer.send({ to: user.email, subject: mail.subject, html: mail.html });
            }));
        }
        catch {
            // a failed email must never stop the restock
        }
    }

    // called by ProductService when the price after discount falls by PRICE_DROP_PERCENT or more , wishlist shoppers only
    async notifyPriceDrop(product: { _id: any; title: string }, oldPrice: number, newPrice: number) {
        const rupees = (value: number) => value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
        const wishlists = await this.wishlistModel.find({ products: product._id }).select('user');
        await this.notifyUsers(wishlists.map((wishlist: any) => wishlist.user), product._id, 'price-drop', `${product.title} dropped from ₹${rupees(oldPrice)} to ₹${rupees(newPrice)}`);
    }

    // called by OrderService and ReturnRequestService when the admin moves a shopper's order or return
    // the open tabs load the orders again when it arrives , so the order page changes without a reload
    async notifyOrderUpdate(userId: any, orderId: any, type: 'order' | 'return', message: string) {
        const notification = await this.shopperNotificationModel.create({ type, message, order: orderId, user: userId });
        this.push(userId.toString(), notification);
    }

    // saves one notification per shopper and pushes it to their open tabs
    // an older one of the same kind for the same product goes , so a product that keeps selling out sends one alert , not four
    private async notifyUsers(users: any[], productId: any, type: string, message: string) {
        const userIds = [...new Set(users.map((user) => user.toString()))];
        if (userIds.length === 0) {
            return;
        }
        await this.shopperNotificationModel.deleteMany({ type, product: productId, user: { $in: userIds } });
        const notifications = await this.shopperNotificationModel.insertMany(userIds.map((userId) => ({
            type,
            message,
            product: productId,
            user: userId,
        })));
        // the same product fields as the list , so the pushed row looks like a loaded one
        await this.shopperNotificationModel.populate(notifications, { path: 'product', select: 'title images price discount stock' });
        // a shopper with the shop open gets it now , the others see it in the list later
        for (const notification of notifications) {
            this.push(notification.user.toString(), notification);
        }
    }

    // every query is filtered by user so a shopper never reads or changes another shopper's notifications
    async findAll(userId: string, skip: number, limit: number) {
        const [notifications, total, unread] = await Promise.all([
            // the product fills the row in the shop , a deleted product comes back as null
            this.shopperNotificationModel.find({ user: userId }).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).populate('product', 'title images price discount stock'),
            this.shopperNotificationModel.countDocuments({ user: userId }),
            this.shopperNotificationModel.countDocuments({ user: userId, read: false }),
        ]);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: notifications,
            total,
            unread,
            hasMore: skip + notifications.length < total,
        };
    }

    async unreadCount(userId: string) {
        const unread = await this.shopperNotificationModel.countDocuments({ user: userId, read: false });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { unread },
        };
    }

    async markAllRead(userId: string) {
        const result = await this.shopperNotificationModel.updateMany({ user: userId, read: false }, { read: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { updated: result.modifiedCount },
            message: 'all notifications marked as read',
        };
    }

    // the shopper's own list only , the bell goes back to 0 with it
    async clearAll(userId: string) {
        const result = await this.shopperNotificationModel.deleteMany({ user: userId });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { deleted: result.deletedCount },
            message: 'notifications cleared',
        };
    }

    async markRead(userId: string, id: string) {
        // another shopper's id gives not found , so it does not leak that the notification exists
        const notification = await this.shopperNotificationModel.findOneAndUpdate({ _id: id, user: userId }, { read: true }, {returnDocument: 'after'});
        if (!notification) {
            throw new NotFoundException('Notification not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: notification,
            message: 'notification marked as read',
        };
    }

    // the products this shopper asked to hear about , the shop uses it to show each button's state
    async findAlerts(userId: string) {
        const products = await this.stockAlertModel.find({ user: userId }).distinct('product');
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: products.map((id: any) => id.toString()),
        };
    }

    // only an out of stock product can be watched , a second tap on the same one changes nothing
    async addAlert(userId: string, productId: string) {
        const product = await this.productModel.findById(productId).select('stock');
        if (!product) {
            throw new NotFoundException('Product not found');
        }
        if ((product.stock ?? 0) > 0) {
            throw new BadRequestException('This product is in stock');
        }
        try {
            await this.stockAlertModel.updateOne({ user: userId, product: productId }, { $setOnInsert: { user: userId, product: productId } }, { upsert: true });
        }
        catch (err) {
            // two taps at once can both try to insert , the unique index keeps one and the other is fine to ignore
            if (!(err instanceof Error && 'code' in err && err.code === 11000)) {
                throw err;
            }
        }
        const alerts = await this.findAlerts(userId);
        return { ...alerts, statusCode: HttpStatus.CREATED, message: 'we will notify you when it is back in stock' };
    }

    async removeAlert(userId: string, productId: string) {
        await this.stockAlertModel.deleteOne({ user: userId, product: productId });
        const alerts = await this.findAlerts(userId);
        return { ...alerts, message: 'you will not be notified' };
    }
}
