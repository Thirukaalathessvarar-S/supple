import * as yup from 'yup';
import { emailPattern } from '../../common/schema/fieldRules.js';

export const forgotPasswordSchema = yup.object({
    email: yup.string().trim().lowercase().required().max(254).matches(emailPattern, 'email must be a valid email'),
}).noUnknown();

export class forgotPasswordDto {
    email: string;
}
