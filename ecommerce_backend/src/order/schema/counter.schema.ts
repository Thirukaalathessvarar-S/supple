import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// one running number per key , the next short order number comes from here
@Schema({ collection: 'counter' })
export class Counter {
    @Prop({ required: true, unique: true })
    key: string;

    @Prop({ required: true, default: 0 })
    seq: number;
}

export const CounterSchema = SchemaFactory.createForClass(Counter);
