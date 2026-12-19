import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

@Schema({ timestamps: true })
export class Testimonial {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({ required: true, trim: true })
    location: string;

    @Prop({ required: true, min: 1, max: 5 })
    rating: number;

    @Prop({ required: true, trim: true, maxlength: 100 })
    comment: string;

    @Prop({ enum: ['pending', 'approved', 'rejected'], default: 'pending' })
    status: string;

    // the logged in user who wrote it , set by the server only
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
    user: mongoose.Types.ObjectId;

    // added by timestamps , declared here so the service can read it
    createdAt: Date;
}

export const TestimonialSchema = SchemaFactory.createForClass(Testimonial);

// the newest testimonial of a user is looked up on every post , the index is not unique because a shopper can post again after 30 days
TestimonialSchema.index({ user: 1, createdAt: -1 });
