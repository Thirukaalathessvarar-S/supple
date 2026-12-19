import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Sale } from './schema/sale.schema.js';
import { updateSaleDto } from './dto/updateSale.dto.js';

@Injectable()
export class SaleService {
    constructor(@InjectModel(Sale.name) private saleModel: any) {}

    // null until the admin saves it once , the home page then hides the section
    async getSale() {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.saleModel.findOne({ key: 'shop' }),
        };
    }

    async updateSale(dto: updateSaleDto) {
        const sale = await this.saleModel.findOneAndUpdate({ key: 'shop' }, { $set: { ...dto, bgImage: dto.bgImage ?? '' } }, { upsert: true, returnDocument: 'after', runValidators: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: sale,
            message: 'sale saved',
        };
    }
}
