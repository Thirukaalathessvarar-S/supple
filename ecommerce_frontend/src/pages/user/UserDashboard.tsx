import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import type {UserDashboardProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {OrderRow} from './OrderRow.tsx'
import {RUPEES_PER_POINT , MAX_POINTS_PER_ORDER} from '../../constants/rewardPoints.ts'
import {wholeRupees} from '../../utils/rupees.ts'

export function UserDashboard({onSelect} : UserDashboardProps){
    const orders = useSelector((state:RootState)=>state.order);
    const wishlist = useSelector((state:RootState)=>state.wishlist);
    const cart = useSelector((state:RootState)=>state.cart);
    // units , like the cart page heading , so both say the same number
    const cartUnits = cart.items.reduce((sum , item)=>sum + item.quantity , 0);
    // a list still loading shows dots , never a 0 that jumps
    const isOrdersLoading = orders.loading && orders.items.length===0;
    const isWishlistLoading = wishlist.loading && wishlist.items.length===0;
    const isCartLoading = cart.loading && cart.items.length===0;
    const points = orders.points;
    const recentOrders = orders.items.slice(0 , 2);
    // the good news first : what the points are worth and where they go , then when each batch expires
    const pointsInfo = [`Each point takes ₹${RUPEES_PER_POINT} off at checkout , up to ${MAX_POINTS_PER_ORDER} points an order` , '1 point for every ₹100 you spend' , points.pending > 0 ? `${points.pending} pending until your orders are delivered` : '' , ...(points.expiries ?? []).map((batch)=>`${batch.points} ${batch.points===1 ? 'point expires' : 'points expire'} on ${new Date(batch.expiresAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}`)].filter((line)=>line!=='');

    return(
        <div className="flex flex-col gap-[24px] max-lg:gap-[20px]">
            <div className="flex flex-wrap justify-between gap-y-[16px]">
                {[{label:'Total Orders' , count:isOrdersLoading ? '...' : orders.items.length , icon:'fa-box'} , {label:'Wishlist Items' , count:isWishlistLoading ? '...' : wishlist.items.length , icon:'fa-heart'} , {label:'Items in Cart' , count:isCartLoading ? '...' : cartUnits , icon:'fa-bag-shopping'} , {label:'Loyalty Points' , count:`${points.credited} pts` , icon:'fa-coins' , worth:`Worth ₹${wholeRupees(points.credited * RUPEES_PER_POINT)} at checkout` , info:pointsInfo}].map((stat)=>(
                    <div key={stat.label} className="card stat-card">
                        <span className="stat-icon shrink-0"><i className={`fa-solid fa-fw ${stat.icon}`}></i></span>
                        <div className="flex flex-col gap-[2px]">
                            <p className="stat-count">{stat.count}</p>
                            {!stat.info && <p className="stat-label">{stat.label}</p>}
                            {stat.worth && <p className="stat-label">{stat.worth}</p>}
                            {/* the points details open on hover , focus or tap , like a material rich tooltip */}
                            {stat.info &&
                                <div className="relative group self-start mt-[2px]">
                                    <Button icon="fa-solid fa-circle-info" label="Know about this" variant="label-link" className="inline-flex items-center gap-[4px] whitespace-nowrap max-sm:whitespace-normal text-left"></Button>
                                    <div className="rich-tooltip rich-tooltip-up">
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
