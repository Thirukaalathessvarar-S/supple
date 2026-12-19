import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchLatestTestimonial} from '../../store/asyncThunk/testimonialThunk.ts'
import {ReviewNew} from '../../components/card/ReviewNew.tsx'

// what shoppers say about using supple , the words come from the server , not from product reviews
export function Reviews(){
    const dispatch = useDispatch<AppDispatch>();
    const testimonials = useSelector((state:RootState)=>state.testimonial.items);

    useEffect(()=>{
        dispatch(fetchLatestTestimonial());
    },[dispatch]);

    // with no testimonials the section stays hidden , an empty heading looks broken
    if(testimonials.length===0){
        return null;
    }

    return(
        <section id="reviews" className="pt-[120px] max-lg:pt-[90px] max-sm:pt-[60px] pb-[170px] max-lg:pb-[140px] max-sm:pb-[100px] bg-[#D9E1E3]">
            <div className="container flex justify-between mb-[60px] max-sm:mb-[50px]">
                <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="serif-title">What our shoppers say</h2>
            </div>

            {/* the gaps leave room for the quote circle and the avatar that hang past each card */}
            <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className='container flex flex-wrap justify-center gap-x-[100px] gap-y-[100px] max-md:gap-y-[80px] max-sm:gap-y-[70px]'>
                {testimonials.map((testimonial , index)=>(
                    <ReviewNew key={testimonial._id} index={index} reviewCount={testimonials.length} rating={testimonial.rating} reviewerName={testimonial.name} comment={testimonial.comment} designation={testimonial.location}></ReviewNew>
                ))}
            </div>
        </section>
    )
}
