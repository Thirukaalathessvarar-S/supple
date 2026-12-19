import * as yup from 'yup';

export const createTestimonialSchema = yup.object({
    location: yup.string().trim().max(40).required(),
    rating: yup.number().integer().min(1).max(5).required(),
    comment: yup.string().trim().max(100).required(),
}).noUnknown();

export class createTestimonialDto {
    location: string;
    rating: number;
    comment: string;
}
