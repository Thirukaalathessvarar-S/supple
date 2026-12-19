import * as yup from 'yup';

export const createShippingExperienceSchema = yup.object({
    orderId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'orderId must be a valid id'),
    rating: yup.number().integer().min(1).max(5).required(),
}).noUnknown();

export class createShippingExperienceDto {
    orderId: string;
    rating: number;
}
