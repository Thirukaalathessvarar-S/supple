import * as yup from 'yup'
import {textRule , optionalText} from './rules.ts'

// the four lines hold 45 letters at most , so the last one still lands inside aos's 3000ms delay
export const bannerSchema = yup.object({
    line1:textRule('Headline first line' , 1 , 10),
    line2:textRule('Headline second line' , 1 , 15),
    line3:textRule('Headline third line' , 1 , 10),
    line4:textRule('Headline fourth line' , 1 , 10),
    eyebrow:textRule('Small heading' , 2 , 30),
    description:textRule('Paragraph' , 10 , 160),
    tagline:textRule('Tagline' , 4 , 60),
    topImageAlt:textRule('Top image alt text' , 3 , 160),
    midImageAlt:textRule('Middle image alt text' , 3 , 160),
    // only needed when there is a box image , the modal checks that on submit
    boxImageAlt:optionalText('Box image alt text' , 160),
    link:yup.string().required('Shop now button opens is required'),
})
