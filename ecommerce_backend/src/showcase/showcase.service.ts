import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Showcase } from './schema/showcase.schema.js';
import { updateShowcaseDto } from './dto/updateShowcase.dto.js';

@Injectable()
export class ShowcaseService {
    constructor(@InjectModel(Showcase.name) private showcaseModel: any) {}

    // null until the admin saves it once , the home page then hides the section
    async getShowcase() {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.showcaseModel.findOne({ key: 'shop' }),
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
