import * as yup from 'yup';

export const updateReviewStatusSchema = yup.object({
    status: yup.string().oneOf(['approved', 'rejected']).required(),
}).noUnknown();

export class updateReviewStatusDto {
    status: 'approved' | 'rejected';
}
