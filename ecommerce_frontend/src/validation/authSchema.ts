import * as yup from 'yup'
import {textRule , emailRule , passwordRule , newPasswordRule} from './rules.ts'

export const loginSchema = yup.object({
    email:emailRule('Email'),
    password:passwordRule('Password').matches(/\d/ , 'Password must contain a number')
})

export const registerSchema = yup.object({
    username:textRule('Full name' , 3 , 50).matches(/^[a-zA-Z0-9 ]+$/ , 'Full name can only contain letters, numbers and spaces'),
    email:emailRule('Email'),
    password:newPasswordRule('Password')
})

export const adminLoginSchema = yup.object({
    email:emailRule('Email'),
    password:passwordRule('Password')
})

export const forgotPasswordSchema = yup.object({
    email:emailRule('Email')
})

export const resetPasswordSchema = yup.object({
    newPassword:newPasswordRule('New password'),
    confirmPassword:yup.string().required('Confirm new password is required').oneOf([yup.ref('newPassword')] , 'Confirm new password must match the new password')
})
