import * as yup from 'yup'
import {textRule} from './rules.ts'

// a card is valid until the end of its expiry month
function isNotExpired(value:string | undefined){
    if(!value || !/^\d{2}\/\d{2}$/.test(value)){
        return true;      // the format rule reports this one
    }
    const month = Number(value.slice(0 , 2));
    const year = 2000 + Number(value.slice(3));
    const today = new Date();
    return year > today.getFullYear() || (year===today.getFullYear() && month >= today.getMonth() + 1);
}

export const cardSchema = yup.object({
    cardholder:textRule('Cardholder name' , 2 , 50).matches(/^[a-zA-Z ]+$/ , 'Cardholder name can contain only letters and spaces'),
    cardNumber:yup.string().required('Card number is required').matches(/^\d{16}$/ , 'Card number must be 16 digits'),
    expiry:yup.string().required('Expiry date is required').matches(/^(0[1-9]|1[0-2])\/\d{2}$/ , 'Expiry date must be in MM/YY format').test('not-expired' , 'Expiry date cannot be in the past' , isNotExpired),
    cvv:yup.string().required('CVV is required').matches(/^\d{3}$/ , 'CVV must be 3 digits')
})

// a upi id is a handle , @ , then the bank or app : ravi.kumar@okaxis
export const upiSchema = yup.string().trim().required('UPI ID is required').max(64 , 'UPI ID must be at most 64 characters').matches(/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/ , 'UPI ID must look like name@bank');
