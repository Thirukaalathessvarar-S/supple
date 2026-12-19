import * as yup from 'yup';
import { checkPromoRules, codeRule, descriptionRule, endsAtRule, isActiveRule, maxDiscountRule, minOrderRule, perUserLimitRule, startsAtRule, typeRule, usageLimitRule, valueRule } from './promoFields.js';

export const createPromoSchema = yup.object({
    code: codeRule.required(),
    type: typeRule.required(),
    value: valueRule.required(),
    maxDiscount: maxDiscountRule,
    minOrder: minOrderRule.default(0),
    startsAt: startsAtRule.required('Starts at is required'),
    endsAt: endsAtRule.required('Ends at is required'),
    usageLimit: usageLimitRule,
    perUserLimit: perUserLimitRule.default(1),
    isActive: isActiveRule.default(true),
    description: descriptionRule.default(''),
}).noUnknown().test('promo-rules', 'Promo rules not met', function (body) {
    const message = checkPromoRules(body);
    return message === '' ? true : this.createError({ message });
});

export class createPromoDto {
    code: string;
    type: 'percent' | 'flat';
    value: number;
    maxDiscount?: number | null;
    minOrder: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
    usageLimit?: number | null;
    perUserLimit: number;
    isActive: boolean;
    description: string;
}
