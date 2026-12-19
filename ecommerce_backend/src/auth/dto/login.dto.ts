import * as yup from 'yup';
import { emailPattern } from '../../common/schema/fieldRules.js';

export const loginSchema = yup.object({
    email: yup.string().trim().lowercase().required().max(254).matches(emailPattern, 'email must be a valid email'),
    password: yup.string().required().max(100),
}).noUnknown();

export class loginDto {
    email: string;
    password: string;
}
