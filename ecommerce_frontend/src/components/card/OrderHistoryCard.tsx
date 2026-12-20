import {useEffect , useRef} from 'react'
import type {OrderHistoryCardProps} from '../../interfaces/types.ts'
import {orderSteps} from '../../constants/orderSteps.ts'
import {orderStatusOptions} from '../../constants/orderStatusOptions.ts'
import {orderDate} from '../../utils/orderDate.ts'
import {Button} from '../common/Button.tsx'
import {orderLabel} from '../../utils/orderLabel.ts'

export function OrderHistoryCard({order , isActive , onSelect} : OrderHistoryCardProps){
    const reached = orderSteps.indexOf(order.status);
    const pieces = order.items.reduce((sum , item)=>sum + item.quantity , 0);
    const products = order.items.length;
    // 2 products , 6 pieces : the product count first , the pieces only when they differ
    const countText = `${products} ${products===1 ? 'product' : 'products'}${pieces!==products ? ` · ${pieces} ${pieces===1 ? 'piece' : 'pieces'}` : ''}`;
    const cardRef = useRef<HTMLDivElement | null>(null);

    // the open order stays in view inside the list , also when it was opened from a link
    useEffect(()=>{
        if(isActive){
            cardRef.current?.scrollIntoView({block:'nearest' , inline:'nearest'});
        }
    },[isActive])

    return(
        <Button onClick={onSelect} variant='order-history-card' className='group relative'>
            <div>
                <p className={isActive ? 'order-history-id-active' : 'order-history-id'}>#{orderLabel(order)}</p>
                <p className='order-history-total'>₹{order.total.toLocaleString('en-IN' , {maximumFractionDigits:0})}</p>
                <p className='order-history-items'>{countText}</p>
            </div>
            <div ref={cardRef} className='flex flex-col items-end pt-[2px]'>
                <p className={orderStatusOptions[order.status].tone}><i className={`bi ${orderStatusOptions[order.status].icon}`}></i><span>{orderStatusOptions[order.status].label}</span></p>
                {/* every row has its day , so two look alike ids are easy to tell apart */}
                <p className='order-history-date'>{orderDate(order.createdAt)}</p>

                {order.status!=='delivered' && order.status!=='cancelled' &&
                    <div className='flex items-center mt-[8px]'>
                        {orderSteps.map((step , index)=>(
                            <div key={step} className='flex items-center'>
                                {index > 0 && <span className={index <= reached ? 'order-history-line-done' : 'order-history-line'}></span>}
                                <span className={index <= reached ? 'order-history-dot-done' : 'order-history-dot'}></span>
                            </div>
                        ))}
                    </div>
                }
            </div>

            <div className={`absolute top-[50%] left-[-22px] max-md:left-[0px] -translate-y-1/2 px-[1.5px] h-[55%] rounded-full bg-[var(--order-bar)] ${isActive ? 'block' : 'hidden group-hover:block'}`}></div>
        </Button>
    )
}
