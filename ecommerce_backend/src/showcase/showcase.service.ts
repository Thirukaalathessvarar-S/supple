import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Showcase } from './schema/showcase.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { linkPrice } from '../common/utils/linkPrice.js';
import { updateShowcaseDto } from './dto/updateShowcase.dto.js';

@Injectable()
export class ShowcaseService {
    constructor(
        @InjectModel(Showcase.name) private showcaseModel: any,
        @InjectModel(Product.name) private productModel: any,
    ) {}

    // the price of each tile that opens one product , /product/<slug> or /product/<id> , so the home page loads no product list
    private async tilePrices(showcase: any) {
        const prices: Record<string, { price: number; discount: number }> = {};
        for (const field of ['link', 'link1', 'link2', 'link3']) {
            const price = await linkPrice(this.productModel, showcase[field]);
            if (price) {
                prices[field] = price;
            }
        }
        return prices;
    }

    // null until the admin saves it once , the home page then hides the section
    async getShowcase() {
        const showcase = await this.showcaseModel.findOne({ key: 'shop' }).lean();
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: showcase ? { ...showcase, prices: await this.tilePrices(showcase) } : null,
        };
    }

    async updateShowcase(dto: updateShowcaseDto) {
        const showcase = await this.showcaseModel.findOneAndUpdate({ key: 'shop' }, { $set: dto }, { upsert: true, returnDocument: 'after', runValidators: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: showcase,
            message: 'showcase saved',
        };
    }
}
