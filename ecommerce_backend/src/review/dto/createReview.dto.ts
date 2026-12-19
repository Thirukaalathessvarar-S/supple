import * as yup from 'yup';

// the photos are uploaded by the browser , the review only keeps their https links
export const reviewImages = yup.array(yup.string().url().matches(/^https:\/\//, 'images must be https links').required()).max(3, 'a review can have at most 3 images');

export const createReviewSchema = yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'productId must be a valid id'),
    rating: yup.number().integer().min(1).max(5).required(),
    comment: yup.string().trim().max(500),
    images: reviewImages,
}).noUnknown();

export class createReviewDto {
    productId: string;
    rating: number;
    comment?: string;
    images?: string[];
}
