import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { indianStates } from '../../common/utils/indianStates.js';
import { addressLabels } from '../../common/schema/addressFields.js';

// a user's saved delivery address , an order keeps its own copy so editing this never changes a placed order
@Schema({ timestamps: true, collection: 'addresses' })
export class Address {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
    user: mongoose.Types.ObjectId;

    @Prop({ enum: addressLabels, default: 'home' })
    label: string;

    // the person who receives the parcel , empty on addresses saved before this field
    @Prop({ default: '' })
    name: string;

    @Prop({ required: true })
    phone: string;

    // house or flat number , building , street and area
    @Prop({ required: true })
    address: string;

    @Prop({ default: '' })
    landmark: string;

    @Prop({ required: true })
    city: string;

    @Prop({ enum: indianStates, required: true })
    state: string;

    @Prop({ required: true })
    pincode: string;

    // only one address per user is the default
    @Prop({ default: false })
    isDefault: boolean;
}

export const AddressSchema = SchemaFactory.createForClass(Address);
