import type {FreeDeliveryProgressProps} from '../../interfaces/types.ts'
import {wholeRupees} from '../../utils/rupees.ts'

function widthClass(percent:number){
    return `w-[${percent}%]`;
}

// tells the shopper how much more to add for free delivery
export function FreeDeliveryProgress({amount , freeFrom} : FreeDeliveryProgressProps){
    const isFree = amount >= freeFrom;
    const percent = freeFrom===0 ? 100 : Math.min(100 , Math.floor(amount / freeFrom * 100));
    const remaining = Math.ceil((freeFrom - amount) * 100) / 100;

    return(
        <div className="flex flex-col gap-[12px] mb-[24px] py-[16px] px-[20px] max-sm:px-[16px] rounded-[24px] bg-[var(--bg-soft)]">
            <p className="flex items-center gap-[8px] label"><i className="fa-solid fa-truck-fast"></i>{isFree ? 'You have free delivery on this order' : `Add ₹ ${wholeRupees(remaining)} more to get free delivery`}</p>
            <div className="w-[100%] flex rounded-full bg-[var(--line)] overflow-hidden">
                <span className={`${widthClass(percent)} py-[4px] rounded-full bg-[var(--ink)] transition-[width] duration-500`}></span>
            </div>
            <p className="text-muted-sm">Free delivery on orders of ₹ {wholeRupees(freeFrom)} or more</p>
        </div>
    )
}
