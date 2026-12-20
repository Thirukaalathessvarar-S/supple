import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// one record for the whole shop , found by its key
@Schema({ collection: 'setting', timestamps: true })
export class Setting {
    @Prop({ required: true, unique: true, default: 'shop' })
    key: string;

    // an order of this amount or more , after the promo discount , gets free delivery
    @Prop({ required: true, min: 0, default: 300 })
    freeDeliveryFrom: number;

    // cash on delivery is refused when the order total is above this , 0 means no limit
    @Prop({ required: true, min: 0, default: 0 })
    codLimit: number;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
