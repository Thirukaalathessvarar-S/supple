import * as yup from 'yup';

// ?token= on GET /shopper-notification/stream , EventSource can not send an Authorization header
export const streamShopperNotificationSchema = yup.object({
    token: yup.string().trim().required('token is required'),
}).noUnknown();

export class streamShopperNotificationDto {
    token: string;
}
