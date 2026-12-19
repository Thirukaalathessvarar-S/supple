import * as yup from 'yup'
import {textRule} from './rules.ts'

// the comment is short so the home page card shows all of it
export const testimonialSchema = yup.object({
    location:textRule('Place' , 2 , 40),
    comment:textRule('Comment' , 10 , 100)
})
