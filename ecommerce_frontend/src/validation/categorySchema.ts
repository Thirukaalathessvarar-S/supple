import * as yup from 'yup'
import {textRule , optionalText} from './rules.ts'

export const categorySchema = yup.object({
    name:textRule('Name' , 2 , 50).matches(/^[a-zA-Z ]+$/ , 'Name must contain only letters and spaces'),
    description:optionalText('Description' , 300)
})
