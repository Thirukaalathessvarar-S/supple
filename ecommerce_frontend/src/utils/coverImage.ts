import {CLOUDINARY_COVER_CROP} from '../helpers/url_helper.ts'

// a cloudinary image gets the wide crop in its url , any other image is shown as it is
export function coverImage(url:string | undefined){
    if(!url || !url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')){
        return url ?? '';
    }
    return url.replace('/image/upload/' , `/image/upload/${CLOUDINARY_COVER_CROP}/`);
}
