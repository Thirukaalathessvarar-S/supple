import * as yup from 'yup';

export const refreshSchema = yup.object({
    refreshToken: yup.string().trim().required(),
}).noUnknown();

export class refreshDto {
    refreshToken: string;
}
