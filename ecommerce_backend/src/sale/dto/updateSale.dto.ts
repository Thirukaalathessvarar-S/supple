import * as yup from 'yup';

// the uploaded images are links on cloudinary's own host
const imageLink = /^https:\/\/res\.cloudinary\.com\/[^\s"'()<>\\]+$/;

export const updateSaleSchema = yup.object({
    leftImage: yup.string().matches(imageLink, 'leftImage must be a cloudinary https link').required(),
    leftImageAlt: yup.string().min(3).max(160).required(),
    rightImage: yup.string().matches(imageLink, 'rightImage must be a cloudinary https link').required(),
    rightImageAlt: yup.string().min(3).max(160).required(),
    heading: yup.string().min(3).max(40).required(),
    description: yup.string().min(10).max(120).required(),
    // one / then a path , a second / or a \ would send the visitor to another site
    link: yup.string().matches(/^\/(?![/\\])\S*$/, 'link must be a page of the shop , like /special/smartphones').max(200).required(),
    // an empty string means no background image
    bgImage: yup.string().matches(imageLink, { message: 'bgImage must be a cloudinary https link', excludeEmptyString: true }),
    bgColor: yup.string().matches(/^#[0-9a-fA-F]{6}$/, 'bgColor must look like #000000').required(),
}).noUnknown();

export class updateSaleDto {
    leftImage: string;
    leftImageAlt: string;
    rightImage: string;
    rightImageAlt: string;
    heading: string;
    description: string;
    link: string;
    bgImage?: string;
    bgColor: string;
}
