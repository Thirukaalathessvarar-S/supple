import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchLatestReviews} from '../../store/asyncThunk/reviewThunk.ts'
import {fetchLatestTestimonial} from '../../store/asyncThunk/testimonialThunk.ts'
import {ReviewNew} from '../../components/card/ReviewNew.tsx'
import {TestimonialCard} from '../../components/card/TestimonialCard.tsx'
import {productPath} from '../../utils/productPath.ts'

// real product reviews from shoppers , buyers first , each with the product it is about , then the approved words about supple itself
export function Reviews(){
    const dispatch = useDispatch<AppDispatch>();
    const reviews = useSelector((state:RootState)=>state.review.latest);
    const testimonials = useSelector((state:RootState)=>state.testimonial.items);

    useEffect(()=>{
        dispatch(fetchLatestReviews());
        dispatch(fetchLatestTestimonial());
    },[dispatch]);

    // with nothing to show the section stays hidden , an empty heading looks broken
    if(reviews.length===0 && testimonials.length===0){
        return null;
    }

    return(
        <section id="reviews" className="pt-[120px] max-lg:pt-[90px] max-sm:pt-[60px] pb-[170px] max-lg:pb-[140px] max-sm:pb-[100px] bg-[#D9E1E3]">
            <div className="container flex justify-between mb-[60px] max-sm:mb-[50px]">
                <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="serif-title">What our shoppers say</h2>
            </div>

            {/* the gaps leave room for the quote circle and the product photo that hang past each card */}
            <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className='container flex flex-wrap justify-center gap-x-[100px] gap-y-[100px] max-md:gap-y-[80px] max-sm:gap-y-[70px]'>
                {reviews.map((review , index)=>(
                    <ReviewNew key={review._id} index={index} reviewCount={reviews.length} rating={review.rating} reviewerName={review.reviewerName} comment={review.comment ?? ''} designation={`${review.verified ? 'Verified buyer · ' : ''}${review.product?.title ?? ''}`} image={review.product?.image} imageAlt={review.product?.title} to={review.product ? productPath(review.product._id , review.product.slug) : undefined}></ReviewNew>
                ))}
            </div>

            {/* what shoppers say about supple itself , approved by the admin , small so the product reviews lead */}
            {testimonials.length > 0 &&
                <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className={`container flex flex-col gap-[20px] ${reviews.length > 0 ? 'mt-[130px] max-md:mt-[110px] max-sm:mt-[90px]' : ''}`}>
                    <p className="eyebrow">About shopping with Supple</p>
                    <div className="flex flex-wrap gap-[16px]">
                        {testimonials.map((testimonial)=>(
                            <TestimonialCard key={testimonial._id} testimonial={testimonial}></TestimonialCard>
                        ))}
                    </div>
                </div>
            }
        </section>
    )
}
