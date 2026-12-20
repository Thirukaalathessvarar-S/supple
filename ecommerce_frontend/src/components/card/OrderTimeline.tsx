import type {OrderTimelineProps , OrderTimelineStep} from '../../interfaces/types.ts'
import {orderSteps} from '../../constants/orderSteps.ts'
import {orderDate} from '../../utils/orderDate.ts'

// done steps are filled , the current one is a ring , a delivered order is all done
function stepDot(reached:number , step:number){
    if(step < reached || reached===orderSteps.length - 1){
        return 'track-dot-done';
    }
    return step===reached ? 'track-dot-current' : 'track-dot';
}

// where the order is , placed , packed , shipped , out for delivery and delivered with the day each happened , the same tracker as a return
// a step the store skipped still shows done once the order is past it , with no day
export function OrderTimeline({order} : OrderTimelineProps){
    const reached = orderSteps.indexOf(order.status);
    const steps: OrderTimelineStep[] = [
        {label:'Placed' , date:order.createdAt , isDone:reached >= 0},
        {label:'Packed' , date:order.packedAt ?? '' , isDone:reached >= 1},
        {label:'Shipped' , date:order.shippedAt ?? '' , isDone:reached >= 2},
        {label:'Out for delivery' , date:order.outForDeliveryAt ?? '' , isDone:reached >= 3},
        {label:'Delivered' , date:order.deliveredAt ?? '' , isDone:reached >= 4},
    ];

    return(
        <div className="flex pt-[6px]">
            {steps.map((step , index)=>(
                <div key={step.label} className="w-[20%] flex flex-col items-center gap-[8px]">
                    <div className="w-[100%] flex items-center">
                        <span className={index===0 ? 'flex-1' : index <= reached ? 'track-line-done' : 'track-line'}></span>
                        <span className={stepDot(reached , index)}></span>
                        <span className={index===steps.length - 1 ? 'flex-1' : index < reached ? 'track-line-done' : 'track-line'}></span>
                    </div>
                    <p className={step.isDone ? 'label text-center' : 'text-muted-sm text-center'}>{step.label}</p>
                    {/* orders from before the dates were kept show the step without a day */}
                    {step.isDone && step.date!=='' && <p className="text-muted-sm text-center">{orderDate(step.date)}</p>}
                </div>
            ))}
        </div>
    )
}
