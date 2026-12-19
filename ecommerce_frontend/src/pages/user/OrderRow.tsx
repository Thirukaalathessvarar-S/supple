import {Link} from 'react-router'
import type {OrderRowProps , OrderStatus} from '../../interfaces/types.ts'
import {orderStatusOptions} from '../../constants/orderStatusOptions.ts'
import {wholeRupees} from '../../utils/rupees.ts'

function statusPill(status:OrderStatus){
    if(status==='delivered'){
        return 'status-pill status-pill-done';
    }
    if(status==='cancelled'){
        return 'status-pill status-pill-cancelled';
    }
    return 'status-pill';
}

export function OrderRow({order} : OrderRowProps){
    const itemCount = order.items.reduce((sum , item)=>sum + item.quantity , 0);
    const placedOn = new Date(order.createdAt).toLocaleDateString('en-US' , {year:'numeric' , month:'short' , day:'2-digit'});

    return(
        <Link to='/order' title="See this order" className="order-row">
            <img src={order.items[0]?.image} alt={order.items[0]?.title ?? 'Ordered product'} className="max-w-[56px] w-[100%] shrink-0 aspect-square object-cover rounded-[8px] bg-[var(--tint)]"></img>
            <div className="flex-1 flex flex-col gap-[2px] overflow-hidden">
                <p className="label truncate">#{order._id.slice(-6).toUpperCase()}</p>
                <p className="row-meta">{placedOn} • {itemCount} {itemCount===1 ? 'item' : 'items'}</p>
                <div className="hidden max-sm:flex mt-[6px]"><span className={statusPill(order.status)}>{orderStatusOptions[order.status].label}</span></div>
            </div>
            <div className="w-[18%] max-sm:hidden shrink-0 flex justify-start"><span className={statusPill(order.status)}>{orderStatusOptions[order.status].label}</span></div>
            <p className="w-[9%] max-sm:w-[24%] shrink-0 label text-nowrap tabular-nums max-sm:text-right">₹{wholeRupees(order.total)}</p>
        </Link>
    )
}
