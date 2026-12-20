import * as yup from 'yup';

// approve or reject many reviews at once , one page of the admin list at most
export const updateReviewsStatusSchema = yup.object({
    ids: yup.array().of(yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'ids must be valid review ids')).min(1).max(100).required(),
    status: yup.string().oneOf(['approved', 'rejected']).required(),
}).noUnknown();

export class updateReviewsStatusDto {
    ids: string[];
    status: 'approved' | 'rejected';
}
