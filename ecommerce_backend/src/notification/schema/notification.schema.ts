import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";

// one shared admin feed , the message is a snapshot so it still reads right after a product or user is deleted
@Schema({timestamps:true})
export class Notification{
    @Prop({ type: String, enum: ['order', 'review', 'return'], required: true })
    type: string;

    @Prop({ required: true })
    message: string;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order' })
    order?: Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Review' })
    review?: Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'ReturnRequest' })
    returnRequest?: Types.ObjectId;

    // who placed the order or wrote the review
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
    user?: Types.ObjectId;

    @Prop({ default: false })
    read: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

NotificationSchema.index({ createdAt: -1 });
NotificationSchema.index({ read: 1 });
