import * as yup from 'yup';

// same password rule as updateMyPassword.dto , the token is the 64 letters the email link carries
export const resetPasswordSchema = yup.object({
    token: yup.string().required().matches(/^[a-f0-9]{64}$/, 'token is not valid'),
    newPassword: yup.string().label('new password').required().min(8).max(100).matches(/[a-zA-Z]/, 'new password must contain a letter').matches(/\d/, 'new password must contain a number'),
    confirmPassword: yup.string().label('confirm password').required().oneOf([yup.ref('newPassword')], 'Passwords do not match'),
}).noUnknown();

export class resetPasswordDto {
    token: string;
    newPassword: string;
    confirmPassword: string;
}
