import {CLOUDINARY_CARD_CROP} from '../helpers/url_helper.ts'

// a cloudinary image gets the square crop in its url , any other image is shown as it is
export function cardImage(url:string | undefined){
    if(!url || !url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')){
        return url ?? '';
    }
    return url.replace('/image/upload/' , `/image/upload/${CLOUDINARY_CARD_CROP}/`);
}
