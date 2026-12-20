import * as yup from 'yup'
import {requiredNumber , optionalText} from './rules.ts'
import {emailPattern , phonePattern} from '../constants/patterns.ts'

// one field , so the schema is the number itself
export const settingSchema = requiredNumber('Free delivery amount').required('Free delivery amount is required').min(0 , 'Free delivery amount can not be negative').max(1000000 , 'Free delivery amount must be at most 1000000');

// one field , 0 turns the limit off
export const codLimitSchema = requiredNumber('Cash on delivery limit').required('Cash on delivery limit is required').min(0 , 'Cash on delivery limit can not be negative').max(1000000 , 'Cash on delivery limit must be at most 1000000');

// one field , 0 makes standard delivery free for every order
export const deliveryFeeSchema = requiredNumber('Delivery fee').required('Delivery fee is required').min(0 , 'Delivery fee can not be negative').max(10000 , 'Delivery fee must be at most 10000');

// all three may stay empty , an empty one is hidden in the footer
export const contactSchema = yup.object({
    contactPhone:yup.string().trim().matches(phonePattern , {message:'Store phone must be a valid 10 digit number' , excludeEmptyString:true}),
    contactEmail:yup.string().trim().max(80 , 'Store email must be at most 80 characters').matches(emailPattern , {message:'Store email is not valid' , excludeEmptyString:true}),
    contactAddress:optionalText('Store address' , 160),
});
