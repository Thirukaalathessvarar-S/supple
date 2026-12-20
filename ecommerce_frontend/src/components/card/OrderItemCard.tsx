import {useState} from 'react'
import type {OrderItemCardProps} from '../../interfaces/types.ts'
import {cardImage} from '../../utils/cardImage.ts'
import {wholeRupees} from '../../utils/rupees.ts'

export function OrderItemCard({item} : OrderItemCardProps){
    // a missing or broken picture shows a plain tile , never the alt text
    const [isBroken , setBroken] = useState<boolean>(false);
    const picture = cardImage(item.image);

    return(
        <div className='flex gap-[15px] font-lato'>
            <div className='order-item-image relative w-[12.3%] max-md:w-[16%] max-sm:w-[26%]'>
                {picture==='' || isBroken ?
                    <span title="No picture" className='img-placeholder absolute inset-0'><i className="fa-regular fa-image"></i></span>
                    : <img src={picture} alt={item.title} onError={()=>setBroken(true)} className='absolute inset-0 w-[100%] h-[100%] object-contain'></img>
                }
            </div>
            <div className='flex-1 flex flex-col pt-[2px] overflow-hidden'>
                <div className='flex justify-between gap-[16px] max-sm:flex-col max-sm:gap-[6px]'>
                    <div className='overflow-hidden'>
                        <p className='flex items-center gap-[7px] mb-[8px]'><span className='order-item-brand truncate'>{item.title}</span></p>
                        <p className='order-item-title'>₹ {wholeRupees(item.price)} each</p>
                        <p className='order-item-count'>Qty: {item.quantity}</p>
                    </div>
                    <div className='flex flex-col items-end shrink-0 max-sm:flex-row max-sm:items-baseline max-sm:gap-[8px] max-sm:pb-[10px]'>
                        <p className='order-item-price'>₹ {wholeRupees(item.price * item.quantity)}</p>
                        <p className='order-item-vat'>GST Included</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
