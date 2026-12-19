import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ReturnRequestService } from './return-request.service.js';
import { createReturnRequestDto, createReturnRequestSchema } from './dto/createReturnRequest.dto.js';
import { updateReturnRequestStatusDto, updateReturnRequestStatusSchema } from './dto/updateReturnRequestStatus.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('return-request')
export class ReturnRequestController {
    constructor(private returnRequestService: ReturnRequestService) {}

    @UseGuards(JwtAuthGuard)
    @Get()
    getMine(@Req() req: any) {
        return this.returnRequestService.getMine(req.user);
    }

    // written before the :id routes so 'admin' and 'eligibility' are not read as ids
    @UseGuards(AdminGuard)
    @Get('admin')
    getAll() {
        return this.returnRequestService.getAll();
    }

    // the items of an order that can still be returned , and until when
    @UseGuards(JwtAuthGuard)
    @Get('eligibility/:orderId')
    getEligibility(@Param('orderId', { schema: idSchema }) orderId: string, @Req() req: any) {
        return this.returnRequestService.getEligibility(orderId, req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    postReturnRequest(@Body({ schema: createReturnRequestSchema }) dto: createReturnRequestDto, @Req() req: any) {
        return this.returnRequestService.createReturnRequest(dto, req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id/cancel')
    cancelReturnRequest(@Param('id', { schema: idSchema }) id: string, @Req() req: any) {
        return this.returnRequestService.cancelReturnRequest(id, req.user);
    }

    @UseGuards(AdminGuard)
    @Put(':id/status')
    updateStatus(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateReturnRequestStatusSchema }) dto: updateReturnRequestStatusDto) {
        return this.returnRequestService.updateStatus(id, dto);
    }
}
