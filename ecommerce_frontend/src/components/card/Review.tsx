import type {ReviewProps} from '../../interfaces/types.ts'
import {Stars} from '../common/Stars.tsx'
import {ReviewPhotos} from '../common/ReviewPhotos.tsx'

export function Review({review} : ReviewProps){
    return(
        <div className="w-[48%] max-md:w-[100%] flex flex-col gap-[12px] p-[20px] max-sm:p-[16px] rounded-[16px] border-solid border-[1px] border-[var(--line)]">
            <div className="flex justify-between items-start gap-[12px]">
                <div className="flex items-center gap-[12px] overflow-hidden">
                    <i className="fa-solid fa-circle-user text-[length:36px] leading-[40px] text-[var(--muted-soft)]"></i>
                    <div className="flex flex-col gap-[2px] overflow-hidden">
                        <p className="overview-value truncate">{review.reviewerName}</p>
                        <p className="text-muted-sm regular-weight">{new Date(review.createdAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</p>
                    </div>
                </div>
                {review.verified && <span title="Bought this product" className="green-text inline-flex items-center gap-[4px] shrink-0"><i className="fa-solid fa-circle-check"></i>Verified</span>}
            </div>

            <Stars rating={review.rating}></Stars>
            {review.comment && <p className="text-muted-sm regular-weight wrap-anywhere">{review.comment}</p>}
            <ReviewPhotos images={review.images} alt={`${review.reviewerName}'s review`}></ReviewPhotos>
        </div>
    )
}
