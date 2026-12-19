import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';

// one wishlist per user , products in the order they were added
@Schema({ timestamps: true })
export class Wishlist {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true })
    user: mongoose.Types.ObjectId;

    @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: Product.name }], default: [] })
    products: mongoose.Types.ObjectId[];
}

export const WishlistSchema = SchemaFactory.createForClass(Wishlist);
