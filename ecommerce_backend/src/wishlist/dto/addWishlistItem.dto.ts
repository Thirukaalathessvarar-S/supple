import * as yup from 'yup';

export const addWishlistItemSchema = yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'productId must be a valid id'),
}).noUnknown();

export class addWishlistItemDto {
    productId: string;
}
