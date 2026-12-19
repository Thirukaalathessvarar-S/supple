import * as yup from 'yup';

// ?token= on GET /notification/stream , EventSource can not send an Authorization header
export const streamNotificationSchema = yup.object({
    token: yup.string().trim().required('token is required'),
}).noUnknown();

export class streamNotificationDto {
    token: string;
}
