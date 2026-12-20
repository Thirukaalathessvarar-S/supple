import type {CustomerRowProps} from '../../../interfaces/types.ts'
import {orderStatusOptions} from '../../../constants/orderStatusOptions.ts'
import {wholeRupees} from '../../../utils/rupees.ts'
import {Button} from '../../../components/common/Button.tsx'
import {orderLabel} from '../../../utils/orderLabel.ts'

function showDate(date:string){
    return new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'});
}

// one shopper , their orders open under the row
export function CustomerRow({customer , isOpen , onToggle} : CustomerRowProps){
    return(
        <div className="flex flex-col">
            <div className={`product-row ${isOpen ? 'bg-[var(--tint)]' : ''}`}>
                <div className="flex-1 flex flex-col gap-[3px] overflow-hidden">
                    <p className="card-title truncate">{customer.name}</p>
                    <p className="text-muted-sm truncate">{customer.email}</p>
                    <p className="text-muted-sm hidden max-md:block">{customer.orderCount} {customer.orderCount===1 ? 'order' : 'orders'} , ₹{wholeRupees(customer.spent)}</p>
                </div>
                <span className="label w-[14%] max-md:hidden">{customer.orderCount}</span>
                <span className="label w-[16%] max-md:hidden">₹{wholeRupees(customer.spent)}</span>
                <span className="text-muted-sm w-[18%] max-sm:hidden">{customer.lastOrderAt ? showDate(customer.lastOrderAt) : 'No orders yet'}</span>
                <div className="w-[12%] max-sm:w-[20%] flex justify-end">
                    <Button onClick={onToggle} isDisabled={customer.orderCount===0} title={isOpen ? 'Hide orders' : 'Show orders'} icon={`fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`} variant="btn-icon btn-icon-slim" className="disabled:opacity-40"></Button>
                </div>
            </div>

            {isOpen &&
                <div className="flex flex-col gap-[8px] pt-[4px] pb-[16px] px-[24px] max-sm:px-[16px] bg-[var(--tint)]">
                    {customer.orders.map((order)=>(
                        <div key={order._id} className="flex justify-between items-center gap-[12px] py-[10px] px-[14px] rounded-[10px] bg-(color:--surface)">
                            <div className="flex flex-col gap-[2px]">
                                <p className="label">#{orderLabel(order)}</p>
                                <p className="text-muted-sm">{showDate(order.createdAt)} , {order.items} {order.items===1 ? 'item' : 'items'}</p>
                            </div>
                            <div className="flex flex-col items-end gap-[2px]">
                                <p className="label">₹{wholeRupees(order.total)}</p>
                                <p className="text-muted-sm">{orderStatusOptions[order.status].label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    )
}
