import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// one document per india post pin code , filled by scripts/seedPincodes.mjs from the public pin code directory
@Schema({ collection: 'pincodes' })
export class Pincode {
    // a string like the pin code on an address , 6 digits and never starts with 0
    @Prop({ required: true, unique: true, trim: true, match: /^[1-9]\d{5}$/ })
    pincode: string;

    @Prop({ required: true, trim: true })
    district: string;

    @Prop({ required: true, trim: true })
    state: string;
}

export const PincodeSchema = SchemaFactory.createForClass(Pincode);
