import * as yup from 'yup'
import {textRule} from './rules.ts'

// the images are checked in the page , yup only checks the text fields
export const saleSchema = yup.object({
    heading:textRule('Heading' , 3 , 40),
    description:textRule('Description' , 10 , 120),
    link:textRule('Shop Now button opens' , 1 , 200).matches(/^\/(?![/\\])\S*$/ , 'Shop Now button opens must be a page of the shop'),
    bgColor:yup.string().required('Background colour is required').matches(/^#[0-9a-fA-F]{6}$/ , 'Background colour must look like #000000'),
    leftImageAlt:textRule('Left image alt text' , 3 , 160),
    rightImageAlt:textRule('Right image alt text' , 3 , 160),
})
