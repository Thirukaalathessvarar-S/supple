// png and jpeg , up to 2 MB , the forms check this before uploading and the cloudinary preset must allow the same
const maxImageSize = 2 * 1024 * 1024;

// the file inputs use this too , so the picker and the check never disagree
export const imageTypes = 'image/png,image/jpeg';

export function isPngOrJpeg(file:File){
    return file.type==='image/png' || file.type==='image/jpeg';
}

export function isSmallImage(file:File){
    return file.size <= maxImageSize;
}

// a picked file is checked before it is kept , yup only checks the text fields , '' means it is fine
export function imageError(file:File){
    if(!isPngOrJpeg(file)){
        return `Images must be PNG or JPEG files , ${file.name} was skipped`;
    }
    if(!isSmallImage(file)){
        return `Images must be 2 MB or smaller , ${file.name} was skipped`;
    }
    return '';
}
