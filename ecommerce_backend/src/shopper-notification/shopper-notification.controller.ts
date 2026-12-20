import { Body, Controller, Delete, Get, MessageEvent, Param, Patch, Post, Query, Req, Sse, SseSignal, UseGuards } from '@nestjs/common';
import { Observable } from 'rxjs';
import { ShopperNotificationService } from './shopper-notification.service.js';
import { listShopperNotificationDto, listShopperNotificationSchema } from './dto/listShopperNotification.dto.js';
import { streamShopperNotificationDto, streamShopperNotificationSchema } from './dto/streamShopperNotification.dto.js';
import { addStockAlertDto, addStockAlertSchema } from './dto/addStockAlert.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

// a shopper only sees their own notifications , req.user is { userId, role } from JwtAuthGuard
@Controller('shopper-notification')
export class ShopperNotificationController {
    constructor(private shopperNotificationService: ShopperNotificationService) {}

    @UseGuards(JwtAuthGuard)
    @Get()
    getAll(@Query({ schema: listShopperNotificationSchema }) query: listShopperNotificationDto, @Req() req: any) {
        return this.shopperNotificationService.findAll(req.user.userId, query.skip, query.limit);
    }

    // no JwtAuthGuard here , the token comes in the url and the service checks it
    @Sse('stream')
    async stream(@Query({ schema: streamShopperNotificationSchema }) query: streamShopperNotificationDto, @SseSignal() signal: AbortSignal): Promise<Observable<MessageEvent>> {
        const userId = await this.shopperNotificationService.userFromToken(query.token);
        return this.shopperNotificationService.connect(userId, signal);
    }

    // the static routes sit above :id
    @UseGuards(JwtAuthGuard)
    @Get('alert')
    getAlerts(@Req() req: any) {
        return this.shopperNotificationService.findAlerts(req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('alert')
    addAlert(@Body({ schema: addStockAlertSchema }) dto: addStockAlertDto, @Req() req: any) {
        return this.shopperNotificationService.addAlert(req.user.userId, dto.productId);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('alert/:productId')
    removeAlert(@Param('productId' , {schema:idSchema}) productId: string, @Req() req: any) {
        return this.shopperNotificationService.removeAlert(req.user.userId, productId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('unread-count')
    getUnreadCount(@Req() req: any) {
        return this.shopperNotificationService.unreadCount(req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('read-all')
    markAllRead(@Req() req: any) {
        return this.shopperNotificationService.markAllRead(req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Delete()
    clearAll(@Req() req: any) {
        return this.shopperNotificationService.clearAll(req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id/read')
    markRead(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        return this.shopperNotificationService.markRead(req.user.userId, id);
    }
}
