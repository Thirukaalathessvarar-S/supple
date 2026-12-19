import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";

// one feed per shopper , the message is a snapshot so it still reads right after a product is deleted
@Schema({timestamps:true})
export class ShopperNotification{
    @Prop({ required: true })
    type: string;

    @Prop({ required: true })
    message: string;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product' })
    product?: Types.ObjectId;

    // an order or return update points at the order , it has no product
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order' })
    order?: Types.ObjectId;

    @Prop({ default: false })
    read: boolean;

    // the shopper this notification belongs to
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;
}

export const ShopperNotificationSchema = SchemaFactory.createForClass(ShopperNotification);

ShopperNotificationSchema.index({ user: 1, createdAt: -1 });
ShopperNotificationSchema.index({ user: 1, read: 1 });
