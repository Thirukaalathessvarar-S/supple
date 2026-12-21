import type {CheckoutSummaryProps} from '../../interfaces/types.ts'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {checkoutTotal} from '../../utils/checkoutTotal.ts'
import {wholeRupees} from '../../utils/rupees.ts'

// read only , shown beside the address and shipping steps
export function CheckoutSummary({orderItems , delivery} : CheckoutSummaryProps){
    const visibleItems = orderItems ?? [];
    const usePromo = useSelector((state:RootState)=>state.order.promo);
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);
    const standardFee = useSelector((state:RootState)=>state.setting.deliveryFee);
    const discount = usePromo?.discount ?? 0;
    const {subtotal , deliveryFee , total} = checkoutTotal(visibleItems , delivery , discount , freeFrom , standardFee);

    return(
        <>
            <div className="card flex-1 max-lg:flex-none max-lg:w-[100%] min-w-0 p-[30px] max-sm:p-[20px]">
                <h3 className="mb-[20px]">Summary</h3>

                {orderItems===null
                    ? <p className="text-muted-sm"><i className="fa-solid fa-spinner"></i> loading...</p>
                    : <>
                        <div className="flex flex-col gap-[12px] mb-[24px]">
                            {visibleItems.map((item)=>(
                                <div key={item.productId} className="flex items-center gap-[16px] max-sm:gap-[12px] bg-[var(--bg-soft)] py-[12px] px-[16px] max-sm:px-[12px] rounded-[16px]">
                                    <img src={item.image} alt={item.title} className="block max-w-[40px] shrink-0"></img>
                                    <div className="flex-1 overflow-hidden flex flex-col gap-[2px]">
                                        <p className="label truncate">{item.title}</p>
                                        <p className="text-muted-sm truncate">{item.quantity} × ₹ {wholeRupees(item.price)}</p>
                                    </div>
                                    <p className="label shrink-0">₹ {wholeRupees(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-between mb-[12px]"><p className="label">Subtotal</p><p className="label">₹ {wholeRupees(subtotal)}</p></div>
                        <div className="flex justify-between items-center mb-[12px]"><p className="label">Delivery</p>{deliveryFee===0 ? <p className="green-text">Free</p> : <p className="label">₹ {wholeRupees(deliveryFee)}</p>}</div>
                        {usePromo && <div className="flex justify-between items-center mb-[12px]"><p className="label">Discount ({usePromo.code})</p><p className="green-text">− ₹ {wholeRupees(discount)}</p></div>}
                        <div className="flex justify-between"><p className="label">Total</p><p className="label">₹ {wholeRupees(total)}</p></div>
                    </>
                }
            </div>
        </>
    )
}
