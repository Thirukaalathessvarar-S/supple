import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Promo {
    @Prop({ required: true, trim: true, uppercase: true, match: /^[A-Z0-9]{4,20}$/ })
    code: string;

    // percent takes value % off the subtotal , flat takes value rupees off
    @Prop({ required: true, enum: ['percent', 'flat'] })
    type: string;

    // percent is a whole number 1 to 90 , flat is more than 0 with at most 2 decimals
    @Prop({ required: true, min: 0.01 })
    value: number;

    // the most a percent code can take off , empty means no cap
    @Prop({ type: Number, min: 0.01, default: null })
    maxDiscount: number | null;

    @Prop({ min: 0, default: 0 })
    minOrder: number;

    @Prop({ type: Date, default: null })
    startsAt: Date | null;

    @Prop({ type: Date, default: null })
    endsAt: Date | null;

    // how many orders can use the code in all , empty means unlimited
    @Prop({ type: Number, min: 1, default: null })
    usageLimit: number | null;

    @Prop({ min: 1, default: 1 })
    perUserLimit: number;

    // set by the server only , a body never sets it
    @Prop({ min: 0, default: 0 })
    usedCount: number;

    @Prop({ default: true })
    isActive: boolean;

    @Prop({ trim: true, maxlength: 120, default: '' })
    description: string;
}

export const PromoSchema = SchemaFactory.createForClass(Promo);

// one promo per code
PromoSchema.index({ code: 1 }, { unique: true });
