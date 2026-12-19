import type {ReturnRequestCardProps} from '../../interfaces/types.ts'
import {returnReasons , returnStatusOptions , returnSteps} from '../../constants/returnOptions.ts'
import {cardImage} from '../../utils/cardImage.ts'
import {orderDate} from '../../utils/orderDate.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import {Button} from '../common/Button.tsx'

// done steps are filled , the current one is a ring , a refunded return is all done
function stepDot(reached:number , step:number){
    if(step < reached || reached===returnSteps.length - 1){
        return 'track-dot-done';
    }
    return step===reached ? 'track-dot-current' : 'track-dot';
}

// one return of the open order , what goes back , where it stands and what comes back
export function ReturnRequestCard({request , isSaving , onCancel} : ReturnRequestCardProps){
    const status = returnStatusOptions[request.status];
    const reached = returnSteps.indexOf(request.status);
    const reason = returnReasons.find((option)=>option.value===request.reason)?.label ?? request.reason;

    return(
        <div className="flex flex-col rounded-[3px] bg-white soft-shadow overflow-hidden">
            <div className={`card-head ${status.band} max-sm:px-[16px] max-sm:flex-wrap`}>
                <div className="flex flex-col gap-[3px]">
                    <p className="label">Return #{request._id.slice(-6).toUpperCase()}</p>
                    <p className="text-muted-sm">Requested on {orderDate(request.createdAt)}</p>
                </div>
                <span className={status.tone}>{status.label}</span>
            </div>

            <div className="flex items-stretch gap-[20px] p-[24px] max-md:flex-col max-sm:p-[16px]">
                <div className="w-[55%] max-md:w-[100%] flex flex-col justify-center gap-[14px]">
                    {request.items.map((item)=>(
                        <div key={item.product} className="flex items-center gap-[14px]">
                            <div className="order-item-image relative w-[14%] max-md:w-[12%] max-sm:w-[20%] aspect-square">
                                <img src={cardImage(item.image)} alt={item.title} className="absolute inset-0 w-[100%] h-[100%] object-contain"></img>
                            </div>
                            <p className="flex-1 order-item-brand truncate">{item.title}</p>
                            <p className="text-muted-sm shrink-0">Qty {item.quantity}</p>
                        </div>
                    ))}
                    {request.note!=='' && <p className="text-muted-sm py-[10px] px-[12px] rounded-[10px] bg-[var(--bg-soft)] wrap-anywhere">“{request.note}”</p>}
                </div>

                <div className="w-[45%] max-md:w-[100%] flex flex-col justify-center gap-[10px] p-[16px] rounded-[12px] bg-[var(--bg-soft)]">
                    <div className="flex justify-between items-baseline gap-[16px]"><span className="text-muted-sm shrink-0">Reason</span><span className="fact-value text-right">{reason}</span></div>
                    {request.status==='refunded' && request.refundedAt && <div className="flex justify-between items-baseline gap-[16px]"><span className="text-muted-sm shrink-0">Refunded on</span><span className="fact-value text-right">{orderDate(request.refundedAt)}</span></div>}
                    <div className="order-details-total gap-[16px] font-lato"><span>{request.status==='refunded' ? 'Refund sent' : 'Refund amount'}</span><span className="order-details-total-value">₹ {wholeRupees(request.refundAmount)}</span></div>
                    {reached===-1 && <p className="red-text wrap-anywhere">{request.status==='rejected' ? `Not approved : ${request.adminNote}` : 'You cancelled this return request.'}</p>}
                    {request.status==='requested' && <Button onClick={onCancel} isDisabled={isSaving} label="Cancel request" variant="btn-outline btn-outline-sm" className="self-start disabled:opacity-40"></Button>}
                </div>
            </div>

            {reached!==-1 &&
                <div className="flex px-[24px] pb-[22px] max-sm:px-[16px]">
                    {returnSteps.map((step , index)=>(
                        <div key={step} className="w-[25%] flex flex-col items-center gap-[8px]">
                            <div className="w-[100%] flex items-center">
                                <span className={index===0 ? 'flex-1' : index <= reached ? 'track-line-done' : 'track-line'}></span>
                                <span className={stepDot(reached , index)}></span>
                                <span className={index===returnSteps.length - 1 ? 'flex-1' : index < reached ? 'track-line-done' : 'track-line'}></span>
                            </div>
                            <p className="text-muted-sm text-center">{returnStatusOptions[step].label}</p>
                        </div>
                    ))}
                </div>
            }
        </div>
    )
}
