import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import type {UserDashboardProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {OrderRow} from './OrderRow.tsx'

export function UserDashboard({onSelect} : UserDashboardProps){
    const orders = useSelector((state:RootState)=>state.order);
    const wishlistCount = useSelector((state:RootState)=>state.wishlist.items.length);
    const cartCount = useSelector((state:RootState)=>state.cart.items.length);
    const points = orders.points;
    const recentOrders = orders.items.slice(0 , 2);

    return(
        <div className="flex flex-col gap-[24px] max-lg:gap-[20px]">
            <div className="flex flex-wrap justify-between gap-y-[16px]">
                {[{label:'Total Orders' , count:orders.items.length , icon:'fa-box'} , {label:'Wishlist Items' , count:wishlistCount , icon:'fa-heart'} , {label:'Cart Items' , count:cartCount , icon:'fa-bag-shopping'} , {label:'Loyalty Points' , count:`${points.credited} pts` , icon:'fa-coins' , info:['1 point for every ₹100 you spend' , `${points.pending} pending until your orders are delivered` , points.nextExpiry ? `${points.nextExpiry.points} ${points.nextExpiry.points===1 ? 'point expires' : 'points expire'} on ${new Date(points.nextExpiry.expiresAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}` : ''].filter((line)=>line!=='')}].map((stat)=>(
                    <div key={stat.label} className="card stat-card">
                        <span className="stat-icon shrink-0"><i className={`fa-solid fa-fw ${stat.icon}`}></i></span>
                        <div className="flex flex-col gap-[2px]">
                            <p className="stat-count">{stat.count}</p>
                            {/* the points card is the count and its link , the popup names it */}
                            {!stat.info && <p className="stat-label">{stat.label}</p>}
                            {/* the points details open on hover , focus or tap , like a material rich tooltip */}
                            {stat.info &&
                                <div className="relative group self-start mt-[2px]">
                                    <Button icon="fa-solid fa-circle-info" label="Know about this" variant="label-link" className="inline-flex items-center gap-[4px] whitespace-nowrap max-sm:whitespace-normal text-left"></Button>
                                    <div className="rich-tooltip">
                                        <p className="label mb-[4px]">How loyalty points work</p>
                                        {stat.info.map((line)=>(
                                            <p key={line} className="text-muted-sm">{line}</p>
                                        ))}
                                    </div>
                                </div>
                            }
                        </div>
                    </div>
                ))}
            </div>

            <div className="card overflow-hidden">
                <div className="card-head">
                    <h3 className="panel-title">Recent Orders</h3>
                    {orders.items.length > 0 && <Button onClick={()=>onSelect('orders')} label="View All" variant="panel-link"></Button>}
                </div>

                {orders.loading && orders.items.length===0 ?
                    <p className="row-meta py-[24px] px-[24px]">Loading your orders...</p> :

                    recentOrders.length===0 ?
                    <div className="flex flex-col items-center gap-[8px] py-[30px] px-[24px] text-center">
                        <i className="fa-solid fa-box-open text-[32px] text-[var(--muted-soft)]"></i>
                        <p className="label">No orders yet</p>
                        <p className="text-muted-sm">Your orders will show here once you place one</p>
                        <Link to="/" className="btn-outline mt-[8px]">Continue shopping</Link>
                    </div> :

                    <div className="flex flex-col">
                        {recentOrders.map((order)=>(
                            <OrderRow key={order._id} order={order}></OrderRow>
                        ))}
                    </div>
                }
            </div>
        </div>
    )
}
