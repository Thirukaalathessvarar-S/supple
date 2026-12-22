import {useState} from 'react'
import {Link , useNavigate} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {OrderRowProps , OrderStatus} from '../../interfaces/types.ts'
import {reorderItems} from '../../store/asyncThunk/cartThunk.ts'
import {orderStatusOptions} from '../../constants/orderStatusOptions.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import {arrivalText , isLate} from '../../utils/orderDelivery.ts'
import {Button} from '../../components/common/Button.tsx'
import {orderLabel} from '../../utils/orderLabel.ts'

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
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken);
    const isReordering = useSelector((state:RootState)=>state.cart.isReordering);
    const itemCount = order.items.reduce((sum , item)=>sum + item.quantity , 0);
    const placedOn = new Date(order.createdAt).toLocaleDateString('en-US' , {year:'numeric' , month:'short' , day:'2-digit'});
    const arrival = arrivalText(order);
    const isFinished = order.status==='delivered' || order.status==='cancelled';
    // a missing or broken picture shows a plain tile , never the alt text
    const [isBroken , setBroken] = useState<boolean>(false);
    const picture = order.items[0]?.image ?? '';

    // the cart opens only when something went in , otherwise the toast explains and the shopper stays here
    async function handleBuyAgain(){
        try{
            const result = await dispatch(reorderItems({items:order.items , token:token ?? ''})).unwrap();
            if(result.added > 0){
                navigate('/cart');
            }
        }
        catch{
            // the thunk already showed the toast
        }
    }

    return(
        <div className="order-row">
            {/* each row opens its own order , the same address the notifications use */}
            <Link to={`/order?id=${order._id}`} title="See this order" className="flex-1 flex items-center gap-[16px] max-sm:gap-[12px] overflow-hidden">
                {picture==='' || isBroken ?
                    <span title="No picture" className="img-placeholder max-w-[56px] w-[100%] shrink-0 aspect-square rounded-[8px]"><i className="fa-regular fa-image"></i></span>
                    : <img src={picture} alt={order.items[0]?.title ?? 'Ordered product'} onError={()=>setBroken(true)} className="max-w-[56px] w-[100%] shrink-0 aspect-square object-cover rounded-[8px] bg-[var(--tint)]"></img>
                }
                <div className="flex-1 flex flex-col gap-[2px] overflow-hidden">
                    <p className="label truncate">#{orderLabel(order)}</p>
                    <p className="row-meta">{placedOn} • {itemCount} {itemCount===1 ? 'item' : 'items'}</p>
                    {arrival!=='' && <p className={isLate(order) ? 'row-meta row-meta-late' : 'row-meta'}>{arrival}</p>}
                    <div className="hidden max-lg:flex mt-[6px]"><span className={statusPill(order.status)}>{orderStatusOptions[order.status].label}</span></div>
                </div>
                <div className="w-[22%] max-lg:hidden shrink-0 flex justify-start"><span className={statusPill(order.status)}>{orderStatusOptions[order.status].label}</span></div>
                {/* the total has its own share of the row , so a long price never pushes the status badge */}
                <p className="w-[14%] max-lg:w-[26%] max-sm:w-[22%] shrink-0 label text-nowrap tabular-nums text-right">₹{wholeRupees(order.total)}</p>
            </Link>
            {/* one slot for both buttons , so the price column stays in line */}
            <div className="w-[16%] min-w-[116px] shrink-0 max-sm:hidden flex">
                {!isFinished && <Button onClick={()=>navigate(`/order?id=${order._id}`)} title="See where this order is" icon="fa-solid fa-location-dot" label="Track order" variant="profile-edit"></Button>}
                {isFinished && <Button onClick={handleBuyAgain} isDisabled={isReordering} title="Add these items to the cart again" icon="fa-solid fa-rotate-right" label="Buy again" variant="profile-edit" className="disabled:opacity-40"></Button>}
            </div>
        </div>
    )
}
