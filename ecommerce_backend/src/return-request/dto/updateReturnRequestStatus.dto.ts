import * as yup from 'yup';

export const updateReturnRequestStatusSchema = yup.object({
    status: yup.string().oneOf(['approved', 'rejected', 'received', 'refunded']).required(),
    // a rejection needs the reason , the shopper reads it
    adminNote: yup.string().trim().max(300).when('status', {
        is: 'rejected',
        then: (schema) => schema.required('Tell the shopper why it was rejected'),
    }),
    // only read when the status is received
    restock: yup.boolean(),
}).noUnknown();

export class updateReturnRequestStatusDto {
    status: 'approved' | 'rejected' | 'received' | 'refunded';
    adminNote?: string;
    restock?: boolean;
}
