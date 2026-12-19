import { BadRequestException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pincode } from './schema/pincode.schema.js';

@Injectable()
export class PincodeService {
    constructor(@InjectModel(Pincode.name) private pincodeModel: Model<Pincode>) {}

    // an address is saved or ordered to only when its pin code is on the list and belongs to the state picked
    async check(pincode: string, state: string) {
        const found = await this.pincodeModel.findOne({ pincode }).select('state -_id').lean();
        if (!found) {
            throw new BadRequestException('Delivery is not available for this pin code yet');
        }
        if (found.state !== state) {
            throw new BadRequestException(`Pin code ${pincode} belongs to ${found.state}, not ${state}`);
        }
    }

    // the district and state of a pin code , a pin code that is not in the list is one we do not deliver to
    async findOne(pincode: string) {
        const found = await this.pincodeModel.findOne({ pincode }).select('pincode district state -_id').lean();
        if (!found) {
            throw new NotFoundException('Delivery is not available for this pin code yet');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: found,
        };
    }
}
