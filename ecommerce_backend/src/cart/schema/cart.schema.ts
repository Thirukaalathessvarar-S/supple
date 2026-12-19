import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';

@Schema({ _id: false })
export class CartItem {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Product.name, required: true })
    product: mongoose.Types.ObjectId;

    @Prop({ required: true, min: 1 })
    quantity: number;
}

export const CartItemSchema = SchemaFactory.createForClass(CartItem);

// one cart per user
@Schema({ timestamps: true })
export class Cart {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true })
    user: mongoose.Types.ObjectId;

    @Prop({ type: [CartItemSchema], default: [] })
    items: CartItem[];
}

export const CartSchema = SchemaFactory.createForClass(Cart);
