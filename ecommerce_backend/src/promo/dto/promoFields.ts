import * as yup from 'yup';
import { hasDecimals } from '../../common/schema/fieldRules.js';

export const promoCodePattern = /^[A-Z0-9]{4,20}$/;

// the code is trimmed and uppercased before it is matched
export const codeRule = yup.string().trim().uppercase().matches(promoCodePattern, 'Code must be 4 to 20 letters or numbers');

export const typeRule = yup.string().oneOf(['percent', 'flat'], 'Type must be percent or flat');

export const valueRule = yup.number().positive('Value must be more than 0');

// null clears an optional field on update
export const maxDiscountRule = yup.number().positive('Max discount must be more than 0').nullable();

export const minOrderRule = yup.number().min(0, 'Min order must be 0 or more');

export const startsAtRule = yup.date().nullable();

export const endsAtRule = yup.date().nullable();

export const usageLimitRule = yup.number().integer('Usage limit must be a whole number').min(1, 'Usage limit must be at least 1').nullable();

export const perUserLimitRule = yup.number().integer('Per user limit must be a whole number').min(1, 'Per user limit must be at least 1');

export const isActiveRule = yup.boolean();

export const descriptionRule = yup.string().trim().max(120, 'Description must be at most 120 characters');

type PromoRules = {
    type?: string;
    value?: number;
    maxDiscount?: number | null;
    minOrder?: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
};

// the rules that need two fields together , returns the message or an empty string
export function checkPromoRules(promo: PromoRules) {
    if (promo.type === 'percent' && promo.value !== undefined && (!Number.isInteger(promo.value) || promo.value < 1 || promo.value > 90)) {
        return 'Value must be a whole number from 1 to 90 for a percent code';
    }
    if (promo.type === 'flat' && promo.value !== undefined && (promo.value <= 0 || !hasDecimals(promo.value, 2))) {
        return 'Value must be more than 0 with at most 2 decimals for a flat code';
    }
    if (promo.maxDiscount != null && promo.type !== 'percent') {
        return 'Max discount is only for a percent code';
    }
    if (promo.maxDiscount != null && !hasDecimals(promo.maxDiscount, 2)) {
        return 'Max discount can have at most 2 decimals';
    }
    if (!hasDecimals(promo.minOrder, 2)) {
        return 'Min order can have at most 2 decimals';
    }
    if (promo.startsAt && promo.endsAt && promo.endsAt <= promo.startsAt) {
        return 'Ends at must be after starts at';
    }
    return '';
}
