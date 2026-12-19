import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {sendTestimonial} from '../../store/asyncThunk/testimonialThunk.ts'
import {ratingMoods} from '../../constants/ratingMoods.ts'
import {testimonialSchema} from '../../validation/testimonialSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {TestimonialModalProps , FieldErrors} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'

const maxComment = 100;

// opens after a star click , only when the shopper may post a testimonial , 30 days after the last one
export function TestimonialModal({initialRating , onClose , onDismiss , onSent} : TestimonialModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const [rating , setRating] = useState<number>(initialRating);
    const [location , setLocation] = useState<string>('');
    const [comment , setComment] = useState<string>('');
    const [errors , setErrors] = useState<FieldErrors>({});
    const [isSaving , setSaving] = useState<boolean>(false);
    const [isSent , setSent] = useState<boolean>(false);

    async function handleSubmit(){
        try{
            await testimonialSchema.validate({location , comment} , {abortEarly:false});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
            }
            return;
        }
        setErrors({});
        setSaving(true);
        try{
            await dispatch(sendTestimonial({body:{location:location.trim() , rating , comment:comment.trim()} , token:auth.accessToken ?? ''})).unwrap();
            setSent(true);
            onSent();
        }
        catch{
            // the thunk already showed the reason
        }
        setSaving(false);
    }

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <div className="card my-auto w-[100%] max-w-[560px] flex flex-col text-[var(--ink)] overflow-hidden">
                        {isSent ?
                            <div className="relative flex flex-col items-center gap-[16px] p-[48px_32px] max-sm:p-[40px_20px] text-center">
                                <div className="absolute top-[12px] right-[12px]">
                                    <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="modal-close"></Button>
                                </div>
                                <span className="icon-box bg-[var(--bg-soft)] text-[var(--primary)]"><i className="fa-solid fa-heart fa-fw"></i></span>
                                <h3>Thank you for your feedback!</h3>
                                <p className="text-muted-sm">Your testimonial has been sent to our team.</p>
                            </div>
                            : <form onSubmit={(event)=>{event.preventDefault();handleSubmit()}} noValidate className="flex flex-col">
                                <div className="relative flex flex-col items-center gap-[24px] p-[52px_32px_28px] max-sm:p-[52px_20px_24px] text-center">
                                    <div className="absolute top-[12px] right-[12px]">
                                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="modal-close"></Button>
                                    </div>
                                    <h3>Can you tell us about your experience with Supple?</h3>

                                    <div className="flex flex-col items-center gap-[8px]">
                                        <p className="label">How satisfied are you shopping with Supple?</p>
                                        <div className="flex gap-[8px]">
                                            {ratingMoods.map((mood)=>(
                                                <Button key={mood.value} onClick={()=>setRating(mood.value)} title={mood.label} variant="mood-pick" className={rating===mood.value ? 'mood-pick-active' : ''}>{mood.emoji}</Button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="w-[100%]">
                                        <Input label="Where are you from?" labelVariant="label block text-center w-[100%]" isRequired={true} name="location" value={location} maxLength={40} placeholder="a city , like Chennai" error={errors.location} onChange={(field)=>{setLocation(field.value);setErrors((prev)=>({...prev , location:''}))}}></Input>
                                    </div>

                                    <div className="w-[100%]">
                                        <Input label="Share your experience" labelVariant="label block text-center w-[100%]" isRequired={true} isTextarea={true} rows={3} name="comment" value={comment} maxLength={maxComment} placeholder="a line or two about shopping with us" error={errors.comment} note={<p className="text-muted-sm text-right">{comment.length}/{maxComment}</p>} onChange={(field)=>{setComment(field.value);setErrors((prev)=>({...prev , comment:''}))}}></Input>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-end gap-[12px] py-[16px] px-[32px] max-sm:px-[20px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
                                    <Button onClick={onDismiss} label="Don't ask me again" variant="label-link" className="mr-auto"></Button>
                                    <Button onClick={onClose} label="Answer later" variant="btn-outline"></Button>
                                    <Button type="submit" label="Send feedback" isDisabled={isSaving} className="disabled:opacity-40"></Button>
                                </div>
                            </form>
                        }
                    </div>
                </div>
            , document.body)}
        </>
    )
}
