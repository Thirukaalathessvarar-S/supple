import {useState} from 'react'
import {Link , useNavigate , useLocation} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import toast from 'react-hot-toast'
import * as yup from 'yup'
import useFilePreview from '../../hooks/UseFilePreview.ts'
import {imageError , imageTypes} from '../../utils/imageFile.ts'
import {sendReview} from '../../store/asyncThunk/reviewThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {reviewSchema} from '../../validation/reviewSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {ReviewFormProps , ReviewErrors} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'

export function ReviewForm({product} : ReviewFormProps){
    const navigate = useNavigate();
    const {pathname} = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const isSaving = useSelector((state:RootState)=>state.review.saving);
    const [rating , setRating] = useState<number>(0);
    const [errors , setErrors] = useState<ReviewErrors>({});
    const {files:photos , addFiles , removeFile , clearFiles} = useFilePreview();
    const maxPhotos = 3;

    function handleRating(star:number){
        setRating(star);
        setErrors(prev => ({ ...prev, rating: '' }));
    }

    // photos are optional , a bad file or one past the third is skipped with a reason
    function handlePhotos(input:HTMLInputElement){
        const files = Array.from(input.files ?? []);
        input.value = '';      // lets the same file be picked again after removing it
        const picked: File[] = [];
        let message = '';
        files.forEach((file)=>{
            const error = imageError(file);
            if(error!==''){
                message = error.replace('Images' , 'Photos');
                return;
            }
            if(photos.length + picked.length >= maxPhotos){
                message = `Photos can be at most ${maxPhotos} , ${file.name} was skipped`;
                return;
            }
            picked.push(file);
        });
        addFiles(picked);
        setErrors(prev => ({ ...prev, images: message }));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        // the review api needs a logged in user
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login');
            return;
        }
        const form = new FormData(formElement);
        try{
            // no star picked is sent as empty , so the schema says the rating is required
            const values = await reviewSchema.validate({rating:rating===0 ? '' : rating , comment:form.get('comment')} , {abortEarly:false});
            setErrors({});
            await dispatch(sendReview({body:{productId:product._id , rating:rating , comment:values.comment ?? ''} , files:photos.map((photo)=>photo.file) , token:auth.accessToken})).unwrap();
            formElement.reset();
            setRating(0);
            clearFiles();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
            }
            // a failed send already showed its toast from the thunk
        }
    }

    // a signed out visitor can't post , so they see how to start instead of a form that sends them away
    if(!auth.accessToken){
        return(
            <div className="w-[50%] max-md:w-[100%] flex flex-col gap-[12px]">
                <h3 className="panel-title">Add a review</h3>
                <p className="text-muted-sm">Bought this product? Log in to rate it and add photos.</p>
                <Link to="/login" state={{from:pathname}} className="btn-outline self-start">Log in to review</Link>
            </div>
        )
    }

    return(
        <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="w-[50%] max-md:w-[100%] flex flex-col gap-[16px]">
            <h3 className="panel-title">Add a review</h3>

            <div className="flex flex-col gap-[4px]">
                <div className="flex items-center gap-[12px]">
                    <p className="eyebrow">Your rating <span className="red-text">*</span></p>
                    <div className="flex gap-[2px]">
                        {[1 , 2 , 3 , 4 , 5].map((star)=>(
                            <Button key={star} onClick={()=>handleRating(star)} title={`${star} star`} icon={`${star <= rating ? 'fa-solid' : 'fa-regular'} fa-star`} variant="star-pick"></Button>
                        ))}
                    </div>
                </div>
                {errors.rating && <p className="red-text">{errors.rating}</p>}
            </div>

            <Input label="Your review" name="comment" isTextarea={true} rows={5} maxLength={500} placeholder="what did you think of it" error={errors.comment} onChange={()=>setErrors(prev => ({ ...prev, comment: '' }))}></Input>

            <div className="flex flex-col gap-[12px]">
                <Input label="Photos" id="photos" type="file" accept={imageTypes} isMultiple={true} isDisabled={photos.length >= maxPhotos} error={errors.images} note={<p className="small-text muted-soft mt-[4px]">Optional , up to {maxPhotos} photos , PNG or JPEG up to 2 MB each</p>} onChange={(field)=>handlePhotos(field as HTMLInputElement)}></Input>
                {photos.length > 0 &&
                    <div className="flex flex-wrap gap-[12px]">
                        {photos.map((photo , index)=>(
                            <div key={photo.preview} className="relative w-[18%] max-sm:w-[30%]">
                                <img src={photo.preview} alt={`review photo ${index + 1}`} className="w-[100%] aspect-[3/4] object-cover rounded-[10px] bg-[var(--tint)]"></img>
                                <Button onClick={()=>removeFile(photo.preview)} title="Remove photo" icon="fa-solid fa-xmark" variant="image-remove"></Button>
                            </div>
                        ))}
                    </div>
                }
            </div>

            <div className="flex flex-wrap items-center gap-[16px]">
                <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Sending...' : 'Submit review'} className="disabled:opacity-40"></Button>
            </div>
        </form>
    )
}
