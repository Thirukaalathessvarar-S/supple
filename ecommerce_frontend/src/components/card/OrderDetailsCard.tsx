import type {OrderDetailsCardProps , OrderDetailRow} from '../../interfaces/types.ts'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import {wholeRupees} from '../../utils/rupees.ts'

export function OrderDetailsCard({order} : OrderDetailsCardProps){
    const address = order.address;
    const payment = paymentOptions.find((option)=>option.value===order.paymentMethod);
    const itemsTotal = order.items.reduce((sum , item)=>sum + item.price * item.quantity , 0);
    const rows: OrderDetailRow[] = [
        {label:'Receiver' , value:address.name , icon:''},
        {label:'Phone Number' , value:address.phone , icon:''},
        {label:'Delivery Address' , value:`${address.address}${address.landmark ? `, ${address.landmark}` : ''}, ${address.city}${address.state ? `, ${address.state}` : ''} ${address.pincode}` , icon:''},
        {label:'Payment' , value:payment?.label ?? 'Not recorded' , icon:payment ? `fa-solid ${payment.icon}` : ''},
    ];
    // the whole bill , so a refund that adds the delivery fee back never looks wrong
    rows.push({label:'Items' , value:`₹ ${wholeRupees(itemsTotal)}` , icon:''});
    rows.push({label:'Delivery fee' , value:(order.deliveryFee ?? 0) > 0 ? `₹ ${wholeRupees(order.deliveryFee ?? 0)}` : 'Free' , icon:''});
    if((order.discount ?? 0) > 0){
        rows.push({label:`Discount (${order.promoCode})` , value:`− ₹ ${wholeRupees(order.discount ?? 0)}` , icon:''});
    }
    if((order.pointsUsed ?? 0) > 0){
        rows.push({label:`Points used (${order.pointsUsed})` , value:`− ₹ ${wholeRupees(order.pointsDiscount ?? 0)}` , icon:''});
    }

    return(
        <div className='flex flex-col pt-[20px] pr-[21px] pb-[20px] pl-[21px] max-sm:pt-[16px] max-sm:pr-[16px] max-sm:pb-[16px] max-sm:pl-[16px] rounded-[3px] bg-white soft-shadow font-lato'>
            <h2 className='order-history-title mb-[23px]'>Order Details</h2>
            <div className='flex flex-col gap-[20px] max-sm:gap-[16px] pb-[19px]'>
                {rows.map((row)=>(
                    <p key={row.label} className='order-details-row'><span className='order-details-label shrink-0'>{row.label}</span><span className='order-details-value'>{row.icon!=='' && <i className={row.icon}></i>}{row.value}</span></p>
                ))}
            </div>
            <div className='order-details-total'>
                <span>Total <span className='order-item-vat'>GST included</span></span>
                <span className='order-details-total-value'>₹ {wholeRupees(order.total)}</span>
            </div>
        </div>
    )
}
