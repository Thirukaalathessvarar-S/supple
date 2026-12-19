import * as yup from 'yup';
import { emailPattern } from '../../common/schema/fieldRules.js';

export const createUserSchema = yup.object({
    name: yup.string().trim().required().min(3).max(50).matches(/^[a-zA-Z0-9 ]+$/, 'name can contain only letters, digits and spaces'),
    email: yup.string().trim().lowercase().required().max(254).matches(emailPattern, 'email must be a valid email'),
    password: yup.string().required().min(8).max(100).matches(/[a-zA-Z]/, 'password must contain a letter').matches(/\d/, 'password must contain a number'),
}).noUnknown();

export class createUserDto {
    name: string;
    email: string;
    password: string;
}
