import * as yup from 'yup'
import {textRule} from './rules.ts'

// the images are checked in the form , yup only checks the text fields
export const showcaseSchema = yup.object({
    imageAlt1:textRule('Image alt text' , 3 , 160),
    title1:textRule('Title' , 3 , 24),
    description1:textRule('Description' , 10 , 150),
    imageAlt2:textRule('Image alt text' , 3 , 160),
    title2:textRule('Title' , 3 , 24),
    description2:textRule('Description' , 10 , 150),
    imageAlt3:textRule('Image alt text' , 3 , 160),
    title3:textRule('Title' , 3 , 24),
    description3:textRule('Description' , 10 , 150),
    imageAlt4:textRule('Image alt text' , 3 , 160),
    title4:textRule('Title' , 3 , 24),
    description4:textRule('Description' , 10 , 150),
    link:textRule('Tile opens' , 1 , 200).matches(/^\/\S*$/ , 'Tile opens must be a page of the shop'),
    link1:textRule('Tile opens' , 1 , 200).matches(/^\/\S*$/ , 'Tile opens must be a page of the shop'),
    link2:textRule('Tile opens' , 1 , 200).matches(/^\/\S*$/ , 'Tile opens must be a page of the shop'),
    link3:textRule('Tile opens' , 1 , 200).matches(/^\/\S*$/ , 'Tile opens must be a page of the shop'),
})
