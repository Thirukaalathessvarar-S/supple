import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Product } from '../../product/schema/product.schema.js';

@Schema({ timestamps: true })
export class Review {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Product.name, required: true})
    productId: mongoose.Types.ObjectId;

    @Prop({ required: true, min: 1, max: 5 })
    rating: number;

    @Prop({ trim: true, maxlength: 500 })
    comment: string;

    // up to 3 photo links from cloudinary , a review without photos has none
    @Prop({ type: [String], default: [] })
    images: string[];

    @Prop({ required: true })
    reviewerName: string;

    @Prop({ required: true })
    reviewerEmail: string;

    // the logged in user who wrote this review
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: mongoose.Types.ObjectId;

    // only approved reviews are shown in the shop , old reviews with no status count as approved
    @Prop({ enum: ['pending', 'approved', 'rejected'], default: 'pending' })
    status: string;

    // true when the writer has a delivered order with this product , set by the server only
    @Prop({ default: false })
    verified: boolean;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
