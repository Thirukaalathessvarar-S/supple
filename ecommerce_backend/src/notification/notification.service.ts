import { ForbiddenException, HttpStatus, Injectable, MessageEvent, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Observable, Subject } from 'rxjs';
import { Notification } from './schema/notification.schema.js';

export type NotificationData = {
    type: 'order' | 'review' | 'return';
    message: string;
    order?: any;
    review?: any;
    returnRequest?: any;
    user?: any;
};

@Injectable()
export class NotificationService {
    constructor(
        @InjectModel(Notification.name) private notificationModel: any,
        private jwtService: JwtService,
    ) {}

    // every open admin tab , the feed is shared so every admin gets every notification
    private streams: Subject<MessageEvent>[] = [];

    // the same checks as AdminGuard , the token comes in the url
    async checkAdminToken(token: string) {
        let payload: any;
        try {
            payload = await this.jwtService.verifyAsync(token);
        }
        catch {
            throw new UnauthorizedException('Invalid or expired token');
        }
        if (payload.role !== 'admin') {
            throw new ForbiddenException('Admins only');
        }
    }

    // only new ones are sent , the admin loads the unread count and the lists by itself
    connect(signal: AbortSignal): Observable<MessageEvent> {
        const live = new Subject<MessageEvent>();
        this.streams.push(live);
        signal.addEventListener('abort', () => {
            this.streams = this.streams.filter((tab) => tab !== live);
            live.complete();
        }, { once: true });
        return live.asObservable();
    }

    // called by OrderService , ReviewService and ReturnRequestService , saved first then pushed to every open admin tab
    async create(data: NotificationData) {
        const notification = await this.notificationModel.create(data);
        for (const tab of this.streams) {
            tab.next({ id: notification._id.toString(), data: notification });
        }
        return notification;
    }

    async findAll(skip: number, limit: number) {
        const [notifications, total, unread] = await Promise.all([
            this.notificationModel.find().sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
            this.notificationModel.countDocuments(),
            this.notificationModel.countDocuments({ read: false }),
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

    async unreadCount() {
        const unread = await this.notificationModel.countDocuments({ read: false });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { unread },
        };
    }

    async markAllRead() {
        const result = await this.notificationModel.updateMany({ read: false }, { read: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { updated: result.modifiedCount },
            message: 'all notifications marked as read',
        };
    }

    async markRead(id: string) {
        const notification = await this.notificationModel.findByIdAndUpdate(id, { read: true }, {returnDocument: 'after'});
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
}
