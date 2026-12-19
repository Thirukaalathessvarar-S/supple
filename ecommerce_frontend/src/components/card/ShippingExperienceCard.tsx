import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {sendShippingExperience} from '../../store/asyncThunk/shippingExperienceThunk.ts'
import {fetchTestimonialEligibility , turnOffTestimonialPrompt} from '../../store/asyncThunk/testimonialThunk.ts'
import type {ShippingExperienceCardProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {TestimonialModal} from '../modal/TestimonialModal.tsx'

// a delivered order asks how the shipping was , a click saves the rating and an order is rated only once
export function ShippingExperienceCard({orderId} : ShippingExperienceCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const {items , savingId} = useSelector((state:RootState)=>state.shippingExperience);
    // the star that opened the testimonial window , 0 while it is closed
    const [useModalRating , setModalRating] = useState<number>(0);
    // the shopper just clicked a star , so the window opens by itself once the server says they may post
    const [useJustRated , setJustRated] = useState<boolean>(false);
    // the shopper may post a testimonial , so the link that opens the window shows
    const [useCanShare , setCanShare] = useState<boolean>(false);
    const saved = items.find((item)=>item.order===orderId);
    const isSaving = savingId===orderId;
    const rating = saved?.rating ?? 0;

    // a rated order asks the server if the window may open , on a fresh click it opens , later the link shows
    useEffect(()=>{
        if(!saved || !auth.accessToken){
            return;
        }
        let isStale = false;
        dispatch(fetchTestimonialEligibility(auth.accessToken)).unwrap()
            .then((eligibility)=>{
                if(isStale || !eligibility.canAsk){
                    return;
                }
                setCanShare(true);
                if(useJustRated){
                    setModalRating(saved.rating);
                    setJustRated(false);
                }
            })
            .catch(()=>{
                // not sure if the shopper may be asked , so no window and no link
            });
        return ()=>{
            isStale = true;
        };
    },[saved?.order])

    async function handleRating(star:number){
        // set first , the saved rating arrives before this function continues
        setJustRated(true);
        try{
            await dispatch(sendShippingExperience({body:{orderId , rating:star} , token:auth.accessToken ?? ''})).unwrap();
        }
        catch{
            setJustRated(false);      // the thunk showed why , so no window
        }
    }

    // saved on the account , so the window and the link stay away in every browser
    async function handleDismiss(){
        try{
            await dispatch(turnOffTestimonialPrompt(auth.accessToken ?? '')).unwrap();
        }
        catch{
            return;      // the thunk showed why , the window stays so the shopper can try again
        }
        setCanShare(false);
        setModalRating(0);
    }

    return(
        <>
            <div className='flex justify-between items-center gap-[16px] max-sm:flex-col max-sm:items-start pt-[20px] pr-[21px] pb-[20px] pl-[21px] max-sm:pt-[16px] max-sm:pr-[16px] max-sm:pb-[16px] max-sm:pl-[16px] rounded-[3px] bg-white soft-shadow font-lato'>
                <div className='flex flex-col gap-[4px] min-w-0'>
                    <h3 className='panel-title'>How was your shipping experience?</h3>
                    <p className='text-muted-sm'>{saved ? `You rated it ${rating} of 5 , thank you.` : 'Select a rating to begin quick survey.'}</p>
                    {saved && useCanShare && <Button onClick={()=>setModalRating(rating)} label="Share your experience" variant="label-link" className="self-start"></Button>}
                </div>
                <div className='flex gap-[6px] shrink-0'>
                    {[1 , 2 , 3 , 4 , 5].map((star)=>(
                        <Button key={star} onClick={()=>handleRating(star)} isDisabled={saved!==undefined || isSaving} title={`${star} star`} icon={`${star <= rating ? 'fa-solid' : 'fa-regular'} fa-star`} variant="shipping-star" className="disabled:cursor-default disabled:hover:opacity-100"></Button>
                    ))}
                </div>
            </div>

            {useModalRating > 0 && <TestimonialModal initialRating={useModalRating} onClose={()=>setModalRating(0)} onDismiss={handleDismiss} onSent={()=>setCanShare(false)}></TestimonialModal>}
        </>
    )
}
