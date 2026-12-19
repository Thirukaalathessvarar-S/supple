import type {StarsProps} from '../../interfaces/types.ts'

// five stars , the rating is rounded so 4.6 shows five full stars
export function Stars({rating} : StarsProps){
    return(
        <span className="flex gap-[3px] shrink-0">
            {[1 , 2 , 3 , 4 , 5].map((star)=>(
                <i key={star} className={`${star <= Math.round(rating) ? 'fa-solid' : 'fa-regular'} fa-star text-[length:var(--rating-size)] leading-[calc(var(--rating-size)+4px)] text-[var(--tertiary)]`}></i>
            ))}
        </span>
    )
}
