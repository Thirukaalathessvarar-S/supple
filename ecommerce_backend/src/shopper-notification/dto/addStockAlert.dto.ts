import * as yup from 'yup';

// body of POST /shopper-notification/alert
export const addStockAlertSchema = yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'productId must be a valid id'),
}).noUnknown();

export class addStockAlertDto {
    productId: string;
}
