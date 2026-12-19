import * as yup from 'yup';

export const updateTestimonialStatusSchema = yup.object({
    status: yup.string().oneOf(['approved', 'rejected']).required(),
}).noUnknown();

export class updateTestimonialStatusDto {
    status: 'approved' | 'rejected';
}
