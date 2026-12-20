import {useState} from 'react'
import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Select} from '../../components/common/Select.tsx'
import {OrderRow} from './OrderRow.tsx'

export function UserOrders(){
    const orders = useSelector((state:RootState)=>state.order);
    const [useStatus , setStatus] = useState<string>('');
    const shownOrders = orders.items.filter((order)=>useStatus==='' || order.status===useStatus);

    return(
        <div className="card overflow-hidden">
            <div className="card-head">
                <div>
                    <h3 className="panel-title">Orders</h3>
                    <p className="row-meta mt-[2px]">{orders.items.length} {orders.items.length===1 ? 'order' : 'orders'} placed</p>
                </div>
                {orders.items.length > 0 && <div className="w-[34%] max-sm:w-[50%]"><Select name="status" value={useStatus} onChange={(value)=>setStatus(value)} title="Show orders" options={[{value:'' , label:'All orders'} , {value:'placed' , label:'In Progress'} , {value:'shipped' , label:'Shipped'} , {value:'delivered' , label:'Delivered'} , {value:'cancelled' , label:'Cancelled'}]}></Select></div>}
            </div>

            {orders.loading && orders.items.length===0 ?
                <p className="row-meta py-[24px] px-[24px]">Loading your orders...</p> :

                orders.items.length===0 ?
                <div className="flex flex-col items-center gap-[8px] py-[30px] px-[24px] text-center">
                    <i className="fa-solid fa-box-open text-[32px] text-[var(--muted-soft)]"></i>
                    <p className="label">No orders yet</p>
                    <p className="text-muted-sm">Your orders will show here once you place one</p>
                    <Link to="/" className="btn-outline mt-[8px]">Continue shopping</Link>
                </div> :

                shownOrders.length===0 ?
                <p className="row-meta py-[24px] px-[24px]">No orders with this status</p> :

                <div className="flex flex-col">
                    {shownOrders.map((order)=>(
                        <OrderRow key={order._id} order={order}></OrderRow>
                    ))}
                </div>
            }
        </div>
    )
}
