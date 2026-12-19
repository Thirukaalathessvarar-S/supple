import { Controller, Get, MessageEvent, Param, Patch, Query, Sse, SseSignal, UseGuards } from '@nestjs/common';
import { Observable } from 'rxjs';
import { NotificationService } from './notification.service.js';
import { listNotificationDto, listNotificationSchema } from './dto/listNotification.dto.js';
import { streamNotificationDto, streamNotificationSchema } from './dto/streamNotification.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

// one feed shared by every admin
@Controller('notification')
export class NotificationController {
    constructor(private notificationService: NotificationService) {}

    @UseGuards(AdminGuard)
    @Get()
    getAll(@Query({ schema: listNotificationSchema }) query: listNotificationDto) {
        return this.notificationService.findAll(query.skip, query.limit);
    }

    // no AdminGuard here , the token comes in the url and the service checks it
    @Sse('stream')
    async stream(@Query({ schema: streamNotificationSchema }) query: streamNotificationDto, @SseSignal() signal: AbortSignal): Promise<Observable<MessageEvent>> {
        await this.notificationService.checkAdminToken(query.token);
        return this.notificationService.connect(signal);
    }

    // the static routes sit above :id
    @UseGuards(AdminGuard)
    @Get('unread-count')
    getUnreadCount() {
        return this.notificationService.unreadCount();
    }

    @UseGuards(AdminGuard)
    @Patch('read-all')
    markAllRead() {
        return this.notificationService.markAllRead();
    }

    @UseGuards(AdminGuard)
    @Patch(':id/read')
    markRead(@Param('id' , {schema:idSchema}) id: string) {
        return this.notificationService.markRead(id);
    }
}
