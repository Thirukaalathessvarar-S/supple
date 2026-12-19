import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { SaleService } from './sale.service.js';
import { updateSaleDto, updateSaleSchema } from './dto/updateSale.dto.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('sale')
export class SaleController {
    constructor(private saleService: SaleService) {}

    @Get()
    getSale() {
        return this.saleService.getSale();
    }

    @UseGuards(AdminGuard)
    @Put()
    updateSale(@Body({ schema: updateSaleSchema }) dto: updateSaleDto) {
        return this.saleService.updateSale(dto);
    }
}
