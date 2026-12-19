import * as yup from 'yup';

// ?skip= and ?limit= on GET /shopper-notification
export const listShopperNotificationSchema = yup.object({
    skip: yup.number().typeError('skip must be a number').integer('skip must be a whole number').min(0, 'skip must be at least 0').default(0),
    limit: yup.number().typeError('limit must be a number').integer('limit must be a whole number').min(1, 'limit must be at least 1').max(50, 'limit must be at most 50').default(20),
}).noUnknown();

export class listShopperNotificationDto {
    skip: number;
    limit: number;
}
