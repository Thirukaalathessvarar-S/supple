import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service.js';
import { createOrderDto, createOrderSchema } from './dto/createOrder.dto.js';
import { checkPromoDto, checkPromoSchema } from './dto/checkPromo.dto.js';
import { updateOrderStatusDto, updateOrderStatusSchema } from './dto/updateOrderStatus.dto.js';
import { deliveryEstimateDto, deliveryEstimateSchema } from './dto/deliveryEstimate.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('order')
export class OrderController {
    constructor(private orderService: OrderService) {}

    // req.user is the logged in user { userId, role }, set by JwtAuthGuard
    @UseGuards(JwtAuthGuard)
    @Post()
    placeOrder(@Body({ schema: createOrderSchema }) dto: createOrderDto, @Req() req: any) {
        return this.orderService.placeOrder(dto, req.user);
    }

    // before :id , what a code would take off , nothing is used up
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @Post('promo')
    checkPromo(@Body({ schema: checkPromoSchema }) dto: checkPromoDto, @Req() req: any) {
        return this.orderService.checkPromo(dto, req.user);
    }

    // no login , the product page asks before the shopper has an account , before ':id' so it is not read as an id
    @Get('delivery-estimate')
    getDeliveryEstimate(@Query({ schema: deliveryEstimateSchema }) query: deliveryEstimateDto) {
        return this.orderService.estimateDelivery(query.pincode);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    getMine(@Req() req: any) {
        return this.orderService.findMine(req.user);
    }

    // written before ':id' so 'points' is not read as an id
    @UseGuards(JwtAuthGuard)
    @Get('points')
    getPoints(@Req() req: any) {
        return this.orderService.findPoints(req.user);
    }

    // written before ':id' so 'all' is not read as an id
    @UseGuards(AdminGuard)
    @Get('all')
    getAll() {
        return this.orderService.findAll();
    }

    // also before ':id' , today's revenue for the admin dashboard
    @UseGuards(AdminGuard)
    @Get('stats/today')
    getTodayStats() {
        return this.orderService.todayStats();
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    getById(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        return this.orderService.findOne(id, req.user);
    }

    @UseGuards(AdminGuard)
    @Put(':id/status')
    updateStatus(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateOrderStatusSchema }) dto: updateOrderStatusDto) {
        return this.orderService.updateStatus(id, dto.status);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id/cancel')
    cancelOrder(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        return this.orderService.cancelOrder(id, req.user);
    }
}
