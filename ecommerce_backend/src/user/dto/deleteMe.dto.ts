import * as yup from 'yup';

// the password again , so someone at an unlocked screen can not wipe the account
export const deleteMeSchema = yup.object({
    password: yup.string().label('password').required().max(100),
}).noUnknown();

export class deleteMeDto {
    password: string;
}
