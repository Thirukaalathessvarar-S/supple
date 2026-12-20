import {CheckoutSummary} from '../../components/card/CheckoutSummary.tsx'
import {deliveryOptions} from '../../constants/deliveryOptions.ts'
import type {ShippingStepProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {FreeDeliveryProgress} from '../../components/common/FreeDeliveryProgress.tsx'
import {deliveryFeeFor} from '../../utils/deliveryFee.ts'
import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchDeliveryEstimate} from '../../store/asyncThunk/deliveryEstimateThunk.ts'
import {estimateRange} from '../../utils/deliveryDate.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import {ChoiceInput} from '../../components/button/ChoiceInput.tsx'
import {checkoutTotal} from '../../utils/checkoutTotal.ts'
import {CheckoutBar} from './CheckoutBar.tsx'

export function ShippingStep({setPage , address , delivery , setDelivery , orderItems} : ShippingStepProps){
    const dispatch = useDispatch<AppDispatch>();
    const estimate = useSelector((state:RootState)=>state.deliveryEstimate.estimate);
    const usePromo = useSelector((state:RootState)=>state.order.promo);
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);
    const standardFee = useSelector((state:RootState)=>state.setting.deliveryFee);
    const subtotal = (orderItems ?? []).reduce((sum , item)=>sum + item.price * item.quantity , 0);
    // free delivery is decided after the promo discount , like the server does
    const amount = Math.round((subtotal - (usePromo?.discount ?? 0)) * 100) / 100;
    const total = orderItems===null ? null : checkoutTotal(orderItems , delivery , usePromo?.discount ?? 0 , freeFrom , standardFee).total;

    // the date follows the pin code of the address picked in the step before
    useEffect(()=>{
        if(address){
            dispatch(fetchDeliveryEstimate(address.pincode));
        }
    },[address , dispatch])

    return(
        <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="container relative flex items-start gap-[30px] max-lg:flex-col">
            <div className="w-[60%] max-lg:w-[100%] min-w-0">
            <h2 className="serif-title mb-[32px] max-lg:mb-[16px]">Shipping Method</h2>

            {orderItems!==null && freeFrom!==null && <FreeDeliveryProgress amount={amount} freeFrom={freeFrom}></FreeDeliveryProgress>}

            <div className="flex flex-col gap-[16px] mb-[24px]">
                {deliveryOptions.filter((option)=>option.isOffered).map((option)=>(
                    <label key={option.value} className="group cursor-pointer opacity-[50%] has-[:checked]:opacity-[100%] flex gap-[16px] max-sm:gap-[12px] items-center max-sm:items-start bg-[var(--bg-soft)] py-[10px] px-[20px] max-sm:py-[12px] max-sm:px-[16px] rounded-[24px]">
                        <ChoiceInput type="radio" name="shipping" value={option.value} checked={delivery===option.value} onChange={()=>setDelivery(option.value)} className="sr-only"></ChoiceInput>
                        {/* round */}
                        <div className="shrink-0 w-[20px] h-[20px] rounded-full border-solid border-[1px] border-[var(--ink)] flex justify-center items-center">
                            <div className="hidden group-has-[:checked]:block w-[10px] h-[10px] bg-[var(--ink)] rounded-full"></div>
                        </div>

                        <div className="flex-1 min-w-0 flex max-sm:flex-col justify-between items-center max-sm:items-start gap-[30px] max-sm:gap-[4px]">
                            <div className="min-w-0 flex max-sm:flex-col gap-[16px] max-sm:gap-[4px]">
                                <p>{deliveryFeeFor(option , amount , freeFrom , standardFee)===0 ? `${option.label} · Free` : `${option.label} · ₹ ${wholeRupees(deliveryFeeFor(option , amount , freeFrom , standardFee))}`}</p>
                                <p>{option.hint}</p>
                            </div>
                            <p className="text-nowrap">{estimate && estimate.pincode===address?.pincode ? estimateRange(estimate) : 'Checking date'}</p>
                        </div>
                    </label>
                ))}
            </div>

            <CheckoutBar total={total}>
                <Button onClick={()=>setPage('address')} label="Back" variant="btn-outline"></Button>
                <Button onClick={()=>setPage('payment')} label="Next"></Button>
            </CheckoutBar>
            </div>

            <CheckoutSummary orderItems={orderItems} delivery={delivery}></CheckoutSummary>
        </div>
    )
}
