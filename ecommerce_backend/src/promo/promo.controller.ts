import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { PromoService } from './promo.service.js';
import { createPromoDto, createPromoSchema } from './dto/createPromo.dto.js';
import { updatePromoDto, updatePromoSchema } from './dto/updatePromo.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@UseGuards(AdminGuard)
@Controller('promo')
export class PromoController {
    constructor(private promoService: PromoService) {}

    @Get()
    getAll() {
        return this.promoService.findAll();
    }

    @Post()
    postPromo(@Body({ schema: createPromoSchema }) dto: createPromoDto) {
        return this.promoService.createPromo(dto);
    }

    @Put(':id')
    updatePromo(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updatePromoSchema }) dto: updatePromoDto) {
        return this.promoService.updatePromo(id, dto);
    }

    @Delete(':id')
    deleteById(@Param('id' , {schema:idSchema}) id: string) {
        return this.promoService.deletePromo(id);
    }
}
