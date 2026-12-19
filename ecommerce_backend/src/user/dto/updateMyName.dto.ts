import * as yup from 'yup';

// same name rules as updateUser.dto , but required
export const updateMyNameSchema = yup.object({
    name: yup.string().trim().required().min(3).max(50).matches(/^[a-zA-Z0-9 ]+$/, 'name can contain only letters, digits and spaces'),
}).noUnknown();

export class updateMyNameDto {
    name: string;
}
