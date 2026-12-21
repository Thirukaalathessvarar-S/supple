import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// a lock is freed when its order is done , this only clears one left behind by a crash
export const orderLockSeconds = 60;

// one lock per shopper and the items they order , the unique key lets only one of two taps through
// mongo removes a lock on its own once it is older than orderLockSeconds
@Schema({ collection: 'orderLock' })
export class OrderLock {
    @Prop({ required: true, unique: true })
    key: string;

    @Prop({ type: Date, default: Date.now, expires: orderLockSeconds })
    createdAt: Date;
}

export const OrderLockSchema = SchemaFactory.createForClass(OrderLock);
