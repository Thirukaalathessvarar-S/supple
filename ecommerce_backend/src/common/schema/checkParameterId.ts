import * as yup from 'yup'

export const idSchema = yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export class idType{
    id:string;
}