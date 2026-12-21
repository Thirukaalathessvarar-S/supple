import {Link} from 'react-router'
import type {ReviewNewProps} from '../../interfaces/types.ts'

export function ReviewNew({index , reviewCount , rating , reviewerName , comment , designation , image , imageAlt , to} : ReviewNewProps){

    return(
        // review-tone-0 / 1 / 2 set --review-color in index.css , the 4th card starts over
        <div className={`relative review-tone-${index % 3} cursor-pointer transition-transform duration-300 hover:-translate-y-[8px] w-[26%] max-xl:w-[40%] max-md:w-[80%] flex flex-col ${index>reviewCount ? 'hidden' : ''}`}>
            {/* the colour slab behind , bigger than the card and cut on a diagonal */}
            <div className='review-back absolute -top-[15px] -right-[15px] -bottom-[15px] left-0 rounded-[41px] bg-[var(--review-color)]'></div>

            {/* centred 15px , 13px inside the card corner , the bite in .review-cut follows this spot */}
            <div className='absolute -top-[22px] -left-[20px] z-[2] w-[70px] h-[70px] flex items-center justify-center bg-[#ffffff] rounded-full'>
                <i className="fa-solid fa-quote-left review-quote"></i>
            </div>

            <div id='review-content' className='review-cut relative z-[1] flex-1 bg-[#ffffff] rounded-[28px] px-[30px] max-sm:px-[20px] pt-[25px] pb-[13px] flex flex-col gap-[12px]'>
                {/* the name starts past the quote circle */}
                <div className='pl-[40px] max-sm:pl-[50px] flex flex-col items-start'>
                    {/* one line , a long name ends in … so every card stays as tall */}
                    <h3 className='review-name capitalize w-[100%] truncate' title={reviewerName}>{reviewerName}</h3>
                    {/* one line , a long product name ends in … so every card stays as tall */}
                    {to ? <Link to={to} title={designation} className='review-designation hover:underline mt-[4px] block w-[100%] truncate'>{designation}</Link> : <p className='review-designation mt-[4px] w-[100%] truncate' title={designation}>{designation}</p>}
                    {/* a light line with a darker start , the inner bar stretches to the line's height */}
                    <span className='mt-[10px] w-[55%] h-[3px] flex bg-[#E4E4E4] rounded-full'>
                        <span className='w-[32%] bg-[#BDBDBD] rounded-full'></span>
                    </span>
                </div>

                {/* stops at three lines with … ( two on a single wide card ) , and always keeps that room */}
                <p className='review-comment review-comment-box line-clamp-3 max-md:line-clamp-2' title={comment}>{comment}</p>

                <div className='review-rating mt-[4px]'>
                    {[1, 2, 3, 4, 5].map(i => (
                        <span key={i} className={`review-star ${i <= rating ? '' : 'opacity-[0.3]'}`}></span>
                    ))}
                </div>
            </div>

            {/* centred on the card's bottom right corner , a white disc in a ring of the card colour */}
            <div className='absolute -right-[55px] max-md:-right-[42px] max-sm:-right-[36px] -bottom-[55px] max-md:-bottom-[42px] max-sm:-bottom-[36px] z-[3] w-[110px] max-md:w-[84px] max-sm:w-[72px] aspect-square flex items-center justify-center bg-[#ffffff] border-[11px] max-md:border-[8px] border-[color:var(--review-color)] rounded-full'>
                {image ? <img src={image} alt={imageAlt ?? 'Reviewed product'} className='w-[70%] aspect-square object-contain'></img> : <i className="bi bi-person-fill review-avatar-icon"></i>}
            </div>
        </div>
    )
}
