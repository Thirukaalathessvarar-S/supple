import * as yup from 'yup';

// same password rule as updateUser.dto
export const updateMyPasswordSchema = yup.object({
    currentPassword: yup.string().label('current password').required().max(100),
    newPassword: yup.string().label('new password').required().min(8).max(100).matches(/[a-zA-Z]/, 'new password must contain a letter').matches(/\d/, 'new password must contain a number'),
    confirmPassword: yup.string().label('confirm password').required().oneOf([yup.ref('newPassword')], 'Passwords do not match'),
}).noUnknown();

export class updateMyPasswordDto {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}
