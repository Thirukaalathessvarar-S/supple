import {useState} from 'react'
import type {ProductReviewsProps , ProductReview} from '../../interfaces/types.ts'
import {reviewSorts} from '../../constants/productDetailTabs.ts'
import {Review} from '../../components/card/Review.tsx'
import {Stars} from '../../components/common/Stars.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Select} from '../../components/common/Select.tsx'
import {Checkbox} from '../../components/button/Checkbox.tsx'
import {ReviewForm} from './ReviewForm.tsx'

function widthClass(percent:number){
    return `w-[${percent}%]`;
}

// sorts a copy , so the product's own list keeps its order
function sortReviews(reviews:ProductReview[] , sort:string){
    const list = [...reviews];
    if(sort==='highest'){
        return list.sort((a , b)=>b.rating - a.rating);
    }
    if(sort==='lowest'){
        return list.sort((a , b)=>a.rating - b.rating);
    }
    return list.sort((a , b)=>new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function ProductReviews({item , productExtra} : ProductReviewsProps){
    const [sort , setSort] = useState<string>('newest');
    const [isPhotosOnly , setPhotosOnly] = useState<boolean>(false);
    const [isAll , setAll] = useState<boolean>(false);

    const reviews = productExtra.reviews;
    const total = reviews.length;
    const average = total ? reviews.reduce((sum , review)=>sum + review.rating , 0) / total : 0;
    const filtered = isPhotosOnly ? reviews.filter((review)=>(review.images ?? []).length > 0) : reviews;
    const sorted = sortReviews(filtered , sort);
    const visibleReviews = isAll ? sorted : sorted.slice(0 , 4);

    return(
        <div className="flex flex-col gap-[40px] max-md:gap-[32px]">
            <div className="flex justify-between gap-[40px] max-md:flex-col max-md:gap-[32px]">
                <div className="w-[44%] max-md:w-[100%] flex flex-col gap-[24px]">
                    <div className="flex flex-col items-center gap-[6px] py-[20px] px-[16px] rounded-[16px] bg-[var(--bg-soft)]">
                        <p className="serif-title">{average.toFixed(1)}</p>
                        <Stars rating={average}></Stars>
                        <p className="text-muted-sm regular-weight">{total===1 ? '1 review' : `${total} reviews`}</p>
                    </div>

                    <div className="flex flex-col gap-[12px]">
                        {[5 , 4 , 3 , 2 , 1].map((star)=>{
                            const count = reviews.filter((review)=>review.rating===star).length;
                            const percent = total ? Math.round((count / total) * 100) : 0;

                            return(
                                <div key={star} className="flex items-center gap-[14px]">
                                    <Stars rating={star}></Stars>
                                    <div className="flex-1 flex rounded-full bg-[var(--line)] overflow-hidden">
                                        <span className={`py-[3px] rounded-full bg-[var(--tertiary)] ${widthClass(percent)}`}></span>
                                    </div>
                                    <p className="text-muted-sm regular-weight w-[6%] text-right">{count}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>

                <ReviewForm product={item}></ReviewForm>
            </div>

            <div className="flex flex-col gap-[20px] pt-[32px] border-solid border-t-[1px] border-[var(--line)]">
                <div className="flex flex-wrap justify-between items-center gap-[12px]">
                    <h3 className="panel-title">Reviews</h3>
                    {total > 0 &&
                        <div className="flex items-center gap-[20px] max-sm:w-[100%]">
                            <Checkbox label="Only with photos" checked={isPhotosOnly} onChange={()=>setPhotosOnly(prev=>!prev)}></Checkbox>
                            <Select name="sort" title="Sort reviews" options={reviewSorts} defaultValue="newest" className="max-sm:flex-1" onChange={(value)=>setSort(value)}></Select>
                        </div>
                    }
                </div>

                {visibleReviews.length===0 ?
                    <p className="text-muted-sm regular-weight">{total===0 ? 'No reviews yet , be the first to write one.' : 'No reviews with photos yet.'}</p>
                    : <div className="flex flex-wrap justify-between gap-y-[20px]">
                        {visibleReviews.map((review)=>(
                            <Review key={review._id} review={review}></Review>
                        ))}
                    </div>
                }

                {sorted.length > 4 &&
                    <Button onClick={()=>setAll(prev=>!prev)} label={isAll ? 'View less' : `View all ${sorted.length} reviews`} icon={`fa-solid ${isAll ? 'fa-chevron-up' : 'fa-chevron-down'} text-[length:12px]`} variant="btn-outline btn-center"></Button>
                }
            </div>
        </div>
    )
}
