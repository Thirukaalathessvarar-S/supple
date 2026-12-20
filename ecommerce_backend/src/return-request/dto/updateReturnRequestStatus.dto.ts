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
    // only read on approval , the day a courier comes for the items , yyyy-mm-dd , empty means the shopper sends them to the store's address
    pickupDate: yup.string().matches(/^(\d{4}-\d{2}-\d{2})?$/, 'pickupDate must be a date like 2026-12-24'),
}).noUnknown();

export class updateReturnRequestStatusDto {
    status: 'approved' | 'rejected' | 'received' | 'refunded';
    adminNote?: string;
    restock?: boolean;
    pickupDate?: string;
}
