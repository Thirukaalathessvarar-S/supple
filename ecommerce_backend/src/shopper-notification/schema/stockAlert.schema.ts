import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";

// a shopper's "notify me" on an out of stock product , kept apart from the wishlist and deleted once the restock note is sent
@Schema({timestamps:true})
export class StockAlert{
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
    product: Types.ObjectId;
}

export const StockAlertSchema = SchemaFactory.createForClass(StockAlert);

// one alert per shopper and product
StockAlertSchema.index({ user: 1, product: 1 }, { unique: true });
StockAlertSchema.index({ product: 1 });
