import * as yup from 'yup'

// the uploaded images are cloudinary https links
const imageLink = /^https:\/\/[^\s"'()<>\\]+$/

// every letter of the headline waits 50ms more , aos stops at 3000ms , so the four lines hold 45 letters at most
export const bannerFields = {
    line1:yup.string().min(1).max(10).required(),
    line2:yup.string().min(1).max(15).required(),
    line3:yup.string().min(1).max(10).required(),
    line4:yup.string().min(1).max(10).required(),
    eyebrow:yup.string().min(2).max(30).required(),
    description:yup.string().min(10).max(160).required(),
    tagline:yup.string().min(4).max(60).required(),
    topImage:yup.string().matches(imageLink, 'topImage must be an https link').required(),
    topImageAlt:yup.string().min(3).max(160).required(),
    midImage:yup.string().matches(imageLink, 'midImage must be an https link').required(),
    midImageAlt:yup.string().min(3).max(160).required(),
    // an empty string means no box image
    boxImage:yup.string().matches(imageLink, {message:'boxImage must be an https link', excludeEmptyString:true}),
    boxImageAlt:yup.string().max(160).when('boxImage', {
        is:(boxImage:string | undefined)=>Boolean(boxImage),
        then:(schema)=>schema.min(3).required('boxImageAlt is required when there is a box image'),
    }),
    // a page of the shop , never an outside site
    link:yup.string().matches(/^\/[a-zA-Z0-9\-/#%?=&]*$/, 'link must be a shop page like /special/beauty').max(120).default('/#product-listing'),
    isActive:yup.boolean().default(true),
    startsAt:yup.string().matches(/^(\d{4}-\d{2}-\d{2})?$/, 'startsAt must be yyyy-mm-dd').default(''),
    endsAt:yup.string().matches(/^(\d{4}-\d{2}-\d{2})?$/, 'endsAt must be yyyy-mm-dd').default('')
        .test('after-start', 'endsAt must be on or after startsAt', function(endsAt){
            const startsAt = this.parent.startsAt;
            return !endsAt || !startsAt || endsAt >= startsAt;
        }),
}

export class bannerBody {
    line1:string;
    line2:string;
    line3:string;
    line4:string;
    eyebrow:string;
    description:string;
    tagline:string;
    topImage:string;
    topImageAlt:string;
    midImage:string;
    midImageAlt:string;
    boxImage?:string;
    boxImageAlt?:string;
    link?:string;
    isActive?:boolean;
    startsAt?:string;
    endsAt?:string;
}
