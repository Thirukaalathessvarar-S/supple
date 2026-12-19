import * as yup from 'yup';

export const updateCartItemSchema = yup.object({
    quantity: yup.number().integer().min(1).required(),
}).noUnknown();

export class updateCartItemDto {
    quantity: number;
}
