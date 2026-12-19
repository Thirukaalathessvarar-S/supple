import * as yup from 'yup';
import { buyNowRule, itemsRule, oneSourceTest } from './createOrder.dto.js';

// asks what a code would take off , nothing is used up
export const checkPromoSchema = yup.object({
    code: yup.string().trim().uppercase().required().max(20, 'code must be at most 20 characters'),
    buyNow: buyNowRule,
    items: itemsRule,
}).noUnknown().test('one-source', 'send buyNow or items , not both', oneSourceTest);

export class checkPromoDto {
    code: string;
    buyNow?: {
        productId: string;
        quantity: number;
    };
    items?: {
        productId: string;
        quantity: number;
    }[];
}
