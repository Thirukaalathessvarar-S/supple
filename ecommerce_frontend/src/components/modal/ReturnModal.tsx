import {useState , useEffect} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {fetchReturnEligibility , sendReturnRequest} from '../../store/asyncThunk/returnRequestThunk.ts'
import {returnReasons} from '../../constants/returnOptions.ts'
import {returnRequestSchema} from '../../validation/returnRequestSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {returnEstimate} from '../../utils/returnEstimate.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {ReturnModalProps , ReturnPicks , ReturnReason , FieldErrors} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'
import {Select} from '../common/Select.tsx'
import {Checkbox} from '../button/Checkbox.tsx'
import {orderLabel} from '../../utils/orderLabel.ts'

const maxNote = 300;

// the server says first what can still go back , then the shopper picks items , a reason and a note
export function ReturnModal({order , onClose} : ReturnModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const {eligibility , eligibilityLoading , savingId} = useSelector((state:RootState)=>state.returnRequest);
    const [picks , setPicks] = useState<ReturnPicks>({});
    const [reason , setReason] = useState<ReturnReason | ''>('');
    const [note , setNote] = useState<string>('');
    const [errors , setErrors] = useState<FieldErrors>({});
    const check = eligibility?.order===order._id ? eligibility : null;      // an answer for another order is stale
    const estimate = returnEstimate(order , picks , reason);
    const units = Object.values(picks).reduce((sum , quantity)=>sum + quantity , 0);
    const isSaving = savingId===order._id;

    useEffect(()=>{
        dispatch(fetchReturnEligibility({orderId:order._id , token:auth.accessToken ?? ''}));
    },[order._id])

    function handlePick(product:string){
        setPicks((prev)=>{
            const next = {...prev};
            if(next[product]){
                delete next[product];
            }
            else{
                next[product] = 1;
            }
            return next;
        });
        setErrors((prev)=>({...prev , items:''}));
    }

    function handleQuantity(product:string , quantity:number , available:number){
        if(quantity < 1 || quantity > available){
            return;
        }
        setPicks((prev)=>({...prev , [product]:quantity}));
    }

    function handleReason(value:string){
        setReason(returnReasons.find((option)=>option.value===value)?.value ?? '');
        setErrors((prev)=>({...prev , reason:''}));
    }

    async function handleSubmit(){
        try{
            await returnRequestSchema.validate({items:units , reason , note} , {abortEarly:false});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
            }
            return;
        }
        if(reason===''){
            return;
        }
        setErrors({});
        const items = Object.keys(picks).map((product)=>({productId:product , quantity:picks[product]}));
        try{
            await dispatch(sendReturnRequest({body:{orderId:order._id , items , reason , note:note.trim()} , token:auth.accessToken ?? ''})).unwrap();
            onClose();
        }
        catch{
            // the thunk already showed the reason
        }
    }

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <div className="card my-auto w-[100%] max-w-[780px] flex flex-col text-[var(--ink)] overflow-hidden">
                        <div className="card-head max-sm:px-[16px]">
                            <div className="flex items-center gap-[14px]">
                                <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-rotate-left fa-fw"></i></span>
                                <div className="flex flex-col gap-[2px]">
                                    <h3>Return items</h3>
                                    <p className="text-muted-sm">Order #{orderLabel(order)}{check?.eligible && ` · return by ${new Date(check.deadline).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}`}</p>
                                </div>
                            </div>
                            <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="modal-close"></Button>
                        </div>

                        {!check ?
                            <p className="text-muted-sm py-[32px] px-[24px] text-center">{eligibilityLoading ? <><i className="fa-solid fa-spinner"></i> checking this order</> : 'this order could not be checked , try again later'}</p>
                            : !check.eligible ?
                                <div className="flex flex-col items-center gap-[12px] py-[32px] px-[24px] text-center">
                                    <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-ban fa-fw"></i></span>
                                    <h3>Returns are closed for this order</h3>
                                    <p className="text-muted-sm">{check.reason}</p>
                                    <Button onClick={onClose} label="Close" variant="btn-outline" className="mt-[8px]"></Button>
                                </div>
                                : <form onSubmit={(event)=>{event.preventDefault();handleSubmit()}} noValidate className="flex items-stretch max-md:flex-col">
                                    <div className="w-[58%] max-md:w-[100%] flex flex-col gap-[18px] py-[22px] px-[24px] max-sm:px-[16px]">
                                        <div className="flex flex-col gap-[10px]">
                                            <p className="label">Items to return <span className="red-text">*</span></p>
                                            {check.items.map((item)=>{
                                                const quantity = picks[item.product] ?? 0;
                                                return(
                                                    <div key={item.product} className={quantity > 0 ? 'return-pick return-pick-active' : 'return-pick'}>
                                                        <div className={`flex-1 flex flex-col gap-[2px] overflow-hidden ${item.available===0 ? 'opacity-50' : ''}`}>
                                                            {item.available===0 ? <p className="label truncate">{item.title}</p> : <Checkbox label={item.title} checked={quantity > 0} onChange={()=>handlePick(item.product)}></Checkbox>}
                                                            <p className="text-muted-sm">{item.available===0 ? 'Already in a return' : `₹ ${wholeRupees(item.price)} each · up to ${item.available}`}</p>
                                                        </div>
                                                        {quantity > 0 &&
                                                            <div className="cart-table-qty shrink-0">
                                                                <Button onClick={()=>handleQuantity(item.product , quantity - 1 , item.available)} isDisabled={quantity===1} title="Remove one" label="-" variant="qty-btn-sm"></Button>
                                                                <p className="label">{quantity}</p>
                                                                <Button onClick={()=>handleQuantity(item.product , quantity + 1 , item.available)} isDisabled={quantity >= item.available} title="Add one" label="+" variant="qty-btn-sm"></Button>
                                                            </div>
                                                        }
                                                    </div>
                                                )
                                            })}
                                            {errors.items && <p className="red-text">{errors.items}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="reason" className="label block">Reason <span className="red-text">*</span></label>
                                            <div className="mt-[8px]">
                                                <Select name="reason" title="Reason" defaultValue="" options={[{value:'' , label:'Select a reason'} , ...returnReasons]} onChange={handleReason}></Select>
                                            </div>
                                            {errors.reason && <p className="red-text">{errors.reason}</p>}
                                        </div>

                                        <Input label="Tell us more" labelVariant="label" isTextarea={true} rows={3} name="note" value={note} maxLength={maxNote} placeholder="what went wrong ?" error={errors.note} note={<p className="text-muted-sm text-right">{note.length} / {maxNote}</p>} onChange={(field)=>{setNote(field.value);setErrors((prev)=>({...prev , note:''}))}}></Input>
                                    </div>

                                    <div className="w-[42%] max-md:w-[100%] flex flex-col gap-[12px] py-[22px] px-[24px] max-sm:px-[16px] bg-[var(--bg-soft)]">
                                        <p className="label">Refund estimate</p>
                                        <div className="flex flex-col gap-[9px]">
                                            <div className="flex justify-between items-baseline gap-[12px]"><span className="text-muted-sm">Items ({units})</span><span className="fact-value">₹ {wholeRupees(estimate.lines)}</span></div>
                                            {estimate.share > 0 && <div className="flex justify-between items-baseline gap-[12px]"><span className="text-muted-sm">Promo and points share</span><span className="green-text">− ₹ {wholeRupees(estimate.share)}</span></div>}
                                            {estimate.fee > 0 && <div className="flex justify-between items-baseline gap-[12px]"><span className="text-muted-sm">Delivery fee back</span><span className="fact-value">₹ {wholeRupees(estimate.fee)}</span></div>}
                                            <div className="flex justify-between items-baseline gap-[12px] pt-[10px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]"><span className="label">You get back</span><span className="price">₹ {wholeRupees(estimate.refund)}</span></div>
                                        </div>
                                        <ul className="flex flex-col gap-[6px] pl-[18px] list-disc text-muted-sm">
                                            <li>The refund is sent after we receive and check the items.</li>
                                            <li>The delivery fee is refunded only when the whole order comes back damaged or wrong.</li>
                                            <li>Points you spent come back only on a full return.</li>
                                        </ul>
                                        <div className="flex flex-wrap gap-[12px] mt-auto pt-[6px]">
                                            <Button type="submit" label="Send request" isDisabled={isSaving} className="disabled:opacity-40"></Button>
                                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                                        </div>
                                    </div>
                                </form>
                        }
                    </div>
                </div>
            , document.body)}
        </>
    )
}
