import * as yup from 'yup'

export const searchSchema = yup.object({
    search:yup.string().matches(/^[a-zA-Z0-9\s]*$/ , 'Search cannot contain special characters')
})
