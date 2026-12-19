import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

// the points one delivered order earned , they expire together , so every order has its own batch
@Schema({ collection: 'rewardpoint', timestamps: true })
export class RewardPoint {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
    user: mongoose.Types.ObjectId;

    // one batch per order , the unique index stops an order from paying its points twice
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true })
    order: mongoose.Types.ObjectId;

    // what the order earned
    @Prop({ required: true, min: 1 })
    points: number;

    // what is left after the shopper spent some
    @Prop({ required: true, min: 0 })
    remaining: number;

    @Prop({ required: true })
    expiresAt: Date;
}

export const RewardPointSchema = SchemaFactory.createForClass(RewardPoint);
