import type {TestimonialCardProps} from '../../interfaces/types.ts'

// one approved testimonial , the words first , then who said it and the stars
export function TestimonialCard({testimonial} : TestimonialCardProps){
    return(
        <div className="testimonial-card">
            <p className="text-muted-sm line-clamp-3">"{testimonial.comment}"</p>
            <div className="flex justify-between items-center gap-[12px]">
                <p className="label capitalize truncate" title={`${testimonial.name} , ${testimonial.location}`}>{testimonial.name}{testimonial.location ? ` , ${testimonial.location}` : ''}</p>
                <span className="testimonial-stars shrink-0" title={`${testimonial.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((star)=>(
                        <i key={star} className={star <= testimonial.rating ? 'fa-solid fa-star' : 'fa-regular fa-star'}></i>
                    ))}
                </span>
            </div>
        </div>
    )
}
