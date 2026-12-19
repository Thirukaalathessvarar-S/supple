import * as yup from 'yup';

export const addCartItemSchema = yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'productId must be a valid id'),
    quantity: yup.number().integer().min(1).default(1),
}).noUnknown();

export class addCartItemDto {
    productId: string;
    quantity: number;
}
