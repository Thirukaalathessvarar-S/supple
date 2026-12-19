import * as yup from 'yup';
import { codeRule, descriptionRule, endsAtRule, isActiveRule, maxDiscountRule, minOrderRule, perUserLimitRule, startsAtRule, typeRule, usageLimitRule, valueRule } from './promoFields.js';

// the rules that mix fields are checked in the service , against the saved promo
export const updatePromoSchema = yup.object({
    code: codeRule,
    type: typeRule,
    value: valueRule,
    maxDiscount: maxDiscountRule,
    minOrder: minOrderRule,
    startsAt: startsAtRule.nonNullable('Starts at can not be empty'),
    endsAt: endsAtRule.nonNullable('Ends at can not be empty'),
    usageLimit: usageLimitRule,
    perUserLimit: perUserLimitRule,
    isActive: isActiveRule,
    description: descriptionRule,
}).noUnknown().test('not-empty', 'Send at least one field to update', (body) => Object.values(body ?? {}).some((value) => value !== undefined));

export class updatePromoDto {
    code?: string;
    type?: 'percent' | 'flat';
    value?: number;
    maxDiscount?: number | null;
    minOrder?: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
    usageLimit?: number | null;
    perUserLimit?: number;
    isActive?: boolean;
    description?: string;
}
