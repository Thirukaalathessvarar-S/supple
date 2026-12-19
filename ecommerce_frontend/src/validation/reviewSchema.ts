import * as yup from 'yup'
import {optionalText , requiredNumber} from './rules.ts'

export const reviewSchema = yup.object({
    rating:requiredNumber('Rating').integer().min(1 , 'Rating must be 1 to 5').max(5 , 'Rating must be 1 to 5'),
    comment:optionalText('Comment' , 500)
})
