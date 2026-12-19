import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

// stored in the "shippingExperience" collection , not the default plural name
@Schema({ collection: 'shippingExperience', timestamps: true })
export class ShippingExperience {
    // the shopper who rated the shipping , set by the server only
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: mongoose.Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true })
    order: mongoose.Types.ObjectId;

    @Prop({ required: true, min: 1, max: 5 })
    rating: number;
}

export const ShippingExperienceSchema = SchemaFactory.createForClass(ShippingExperience);

// an order is rated once , a repeated order id is refused by the database itself
ShippingExperienceSchema.index({ order: 1 }, { unique: true });
