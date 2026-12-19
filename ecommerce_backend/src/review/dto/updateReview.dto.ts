import * as yup from 'yup';
import { reviewImages } from './createReview.dto.js';

export const updateReviewSchema = yup.object({
    rating: yup.number().integer().min(1).max(5),
    comment: yup.string().trim().max(500),
    images: reviewImages,
}).noUnknown();

export class updateReviewDto {
    rating?: number;
    comment?: string;
    images?: string[];
}
