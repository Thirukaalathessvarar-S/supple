import * as yup from 'yup';

// the uploaded images are cloudinary https links
const imageLink = /^https:\/\/[^\s"'()<>\\]+$/;

export const updateShowcaseSchema = yup.object({
    image1: yup.string().matches(imageLink, 'image1 must be an https link').required(),
    imageAlt1: yup.string().min(3).max(160).required(),
    title1: yup.string().min(3).max(24).required(),
    description1: yup.string().min(10).max(150).required(),
    image2: yup.string().matches(imageLink, 'image2 must be an https link').required(),
    imageAlt2: yup.string().min(3).max(160).required(),
    title2: yup.string().min(3).max(24).required(),
    description2: yup.string().min(10).max(150).required(),
    image3: yup.string().matches(imageLink, 'image3 must be an https link').required(),
    imageAlt3: yup.string().min(3).max(160).required(),
    title3: yup.string().min(3).max(24).required(),
    description3: yup.string().min(10).max(150).required(),
    image4: yup.string().matches(imageLink, 'image4 must be an https link').required(),
    imageAlt4: yup.string().min(3).max(160).required(),
    title4: yup.string().min(3).max(24).required(),
    description4: yup.string().min(10).max(150).required(),
    link: yup.string().matches(/^\/\S*$/, 'link must start with /').max(200).required(),
    // tiles 1 to 3 open a page too , the whole tile is the link
    link1: yup.string().matches(/^\/\S*$/, 'link1 must start with /').max(200).default('/#product-listing'),
    link2: yup.string().matches(/^\/\S*$/, 'link2 must start with /').max(200).default('/#product-listing'),
    link3: yup.string().matches(/^\/\S*$/, 'link3 must start with /').max(200).default('/#product-listing'),
}).noUnknown();

export class updateShowcaseDto {
    image1: string;
    imageAlt1: string;
    title1: string;
    description1: string;
    image2: string;
    imageAlt2: string;
    title2: string;
    description2: string;
    image3: string;
    imageAlt3: string;
    title3: string;
    description3: string;
    image4: string;
    imageAlt4: string;
    title4: string;
    description4: string;
    link: string;
    link1: string;
    link2: string;
    link3: string;
}
