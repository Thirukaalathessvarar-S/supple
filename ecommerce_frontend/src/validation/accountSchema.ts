import * as yup from 'yup'
import {textRule , newPasswordRule} from './rules.ts'

// one field , so the schema is the string itself
export const usernameSchema = textRule('Username' , 3 , 50).matches(/^[a-zA-Z0-9 ]+$/ , 'Username can contain only letters, digits and spaces');

export const passwordSchema = yup.object({
    newPassword:newPasswordRule('New password'),
    confirmPassword:yup.string().required('Confirm new password is required').oneOf([yup.ref('newPassword')] , 'Confirm new password must match the new password')
})
