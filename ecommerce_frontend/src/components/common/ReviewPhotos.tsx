import {useState} from 'react'
import type {ReviewPhotosProps} from '../../interfaces/types.ts'
import {CLOUDINARY_REVIEW_CROP} from '../../helpers/url_helper.ts'
import {Button} from './Button.tsx'
import {ImageModal} from '../modal/ImageModal.tsx'

// a cloudinary photo gets the portrait crop in its url , any other image is shown as it is
function thumbImage(url:string){
    if(!url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')){
        return url;
    }
    return url.replace('/image/upload/' , `/image/upload/${CLOUDINARY_REVIEW_CROP}/`);
}

// small thumbnails under a review , a click opens the full photo in the zoom modal
export function ReviewPhotos({images , alt} : ReviewPhotosProps){
    const [useImage , setImage] = useState<string>('');

    if(!images || images.length===0){
        return null;
    }

    return(
        <>
            <div className="flex flex-wrap gap-[8px]">
                {images.map((image , index)=>(
                    <Button key={image} onClick={()=>setImage(image)} title="View photo" variant="photo-thumb">
                        <img src={thumbImage(image)} alt={`${alt} photo ${index + 1}`} className="w-[100%] aspect-[3/4] object-cover"></img>
                    </Button>
                ))}
            </div>

            {useImage!=='' && <ImageModal img={useImage} alt={alt} onClose={()=>setImage('')}></ImageModal>}
        </>
    )
}
