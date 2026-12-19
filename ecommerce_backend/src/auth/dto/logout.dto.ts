import * as yup from 'yup';

export const logoutSchema = yup.object({
    refreshToken: yup.string().trim().required(),
}).noUnknown();

export class logoutDto {
    refreshToken: string;
}
