import * as yup from 'yup';
import { categoryNamePattern } from '../../common/schema/checkParamCategory.js';

export const createCategorySchema = yup.object({
    name: yup.string().trim().required().min(2).max(50).matches(categoryNamePattern, 'Name must contain only letters and spaces'),
    image: yup.string().url().matches(/^https:\/\//, 'image must be an https link').required(),
    // optional , an empty string clears it
    coverImage: yup.string().url('Cover image must be an https link').matches(/^https:\/\//, { message: 'Cover image must be an https link', excludeEmptyString: true }),
    description: yup.string().trim().max(300, 'Description must be at most 300 characters'),
}).noUnknown();

export class createCategoryDto {
    name: string;
    image: string;
    coverImage?: string;
    description?: string;
}
