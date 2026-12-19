import * as yup from 'yup';
import { returnReasons } from '../../common/utils/returnPolicy.js';

const idRule = (name: string) => yup.string().required().matches(/^[0-9a-fA-F]{24}$/, `${name} must be a valid id`);

export const createReturnRequestSchema = yup.object({
    orderId: idRule('orderId'),
    items: yup.array().of(
        yup.object({
            productId: idRule('productId'),
            quantity: yup.number().integer().min(1).required(),
        }).noUnknown(),
    ).min(1).max(50).required(),
    reason: yup.string().oneOf(returnReasons).required(),
    note: yup.string().trim().max(300).default(''),
}).noUnknown();

export class createReturnRequestDto {
    orderId: string;
    items: { productId: string; quantity: number }[];
    reason: string;
    note?: string;
}
