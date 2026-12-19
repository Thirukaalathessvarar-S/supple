import * as yup from 'yup'
import {optionalText} from './rules.ts'
import {returnReasons} from '../constants/returnOptions.ts'

export const returnRequestSchema = yup.object({
    items:yup.number().min(1 , 'Items to return is required'),
    reason:yup.string().required('Reason is required').oneOf(returnReasons.map((reason)=>reason.value) , 'Reason is not valid'),
    note:optionalText('Tell us more' , 300),
})
