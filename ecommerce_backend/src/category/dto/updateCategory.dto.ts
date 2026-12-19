import * as yup from 'yup';
import { categoryNamePattern } from '../../common/schema/checkParamCategory.js';

// a new name also moves the products , they are linked by name
export const updateCategorySchema = yup.object({
    name: yup.string().trim().min(2).max(50).matches(categoryNamePattern, 'Name must contain only letters and spaces'),
    image: yup.string().url().matches(/^https:\/\//, 'image must be an https link'),
    // optional , an empty string clears it
    coverImage: yup.string().url('Cover image must be an https link').matches(/^https:\/\//, { message: 'Cover image must be an https link', excludeEmptyString: true }),
    description: yup.string().trim().max(300, 'Description must be at most 300 characters'),
}).noUnknown();

export class updateCategoryDto {
    name?: string;
    image?: string;
    coverImage?: string;
    description?: string;
}
