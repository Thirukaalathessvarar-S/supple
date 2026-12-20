import * as yup from 'yup'
import {textRule , passwordRule , newPasswordRule} from './rules.ts'

// one field each , so the schema is the string itself
// the name the store shows and puts on deliveries , not a login handle
export const usernameSchema = textRule('Name' , 3 , 50).matches(/^[a-zA-Z0-9 ]+$/ , 'Name can contain only letters, digits and spaces');

export const deleteAccountSchema = passwordRule('Password');

export const passwordSchema = yup.object({
    currentPassword:passwordRule('Current password'),
    newPassword:newPasswordRule('New password'),
    confirmPassword:yup.string().required('Confirm new password is required').oneOf([yup.ref('newPassword')] , 'Confirm new password must match the new password')
})
