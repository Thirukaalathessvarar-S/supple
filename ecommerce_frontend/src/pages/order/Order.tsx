import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useNavigate , useSearchParams} from 'react-router'
import type {RootState , AppDispatch} from '../../store/store'
import {fetchOrders , cancelOrder} from '../../store/asyncThunk/orderThunk.ts'
import {reorderItems} from '../../store/asyncThunk/cartThunk.ts'
import {fetchShippingExperiences} from '../../store/asyncThunk/shippingExperienceThunk.ts'
import {fetchMyReturns , cancelReturnRequest} from '../../store/asyncThunk/returnRequestThunk.ts'
import type {Order as OrderType , OrderStatus , ReturnRequest} from '../../interfaces/types.ts'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import {deliveryOptions} from '../../constants/deliveryOptions.ts'
import {orderSteps} from '../../constants/orderSteps.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {OrderHistoryCard} from '../../components/card/OrderHistoryCard.tsx'
import {orderDate} from '../../utils/orderDate.ts'
import {OrderDetailsCard} from '../../components/card/OrderDetailsCard.tsx'
import {ShippingExperienceCard} from '../../components/card/ShippingExperienceCard.tsx'
import {ReturnRequestCard} from '../../components/card/ReturnRequestCard.tsx'
import {ReturnModal} from '../../components/modal/ReturnModal.tsx'
import {OrderItemCard} from '../../components/card/OrderItemCard.tsx'
import {wholeRupees} from '../../utils/rupees.ts'
import {isReturnOpen} from '../../utils/returnWindow.ts'

// done steps are filled , the current one is a ring , a delivered order is all done
function trackDot(status:OrderStatus , step:number){
    const reached = orderSteps.indexOf(status);
    if(step < reached || status==='delivered'){
        return 'track-dot-done';
    }
    if(step===reached){
        return 'track-dot-current';
    }
    return 'track-dot';
}

// the line into a step turns solid once the order reaches it
function trackLine(status:OrderStatus , step:number){
    return step <= orderSteps.indexOf(status) ? 'track-line-done' : 'track-line';
}

export function Order(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    // a notification opens the page with the order it is about , /order?id=...
    const auth = useSelector((state:RootState)=>state.auth);
    const {items:additional , loading , error , savingId} = useSelector((state:RootState)=>state.order);
    const isReordering = useSelector((state:RootState)=>state.cart.isReordering);
    const [useCancel , setCancel] = useState<OrderType | null>(null);
    const [searchParams] = useSearchParams();
    const [useActive , setActive] = useState<string>(searchParams.get('id') ?? '');
    const active = additional.find((order)=>order._id===useActive) ?? additional[0];
    const {items:returns , savingId:returnSavingId} = useSelector((state:RootState)=>state.returnRequest);
    const [useReturnOrder , setReturnOrder] = useState<OrderType | null>(null);
    const [useCancelReturn , setCancelReturn] = useState<ReturnRequest | null>(null);
    const activeReturns = returns.filter((request)=>request.order===active?._id);

    useEffect(()=>{
        if(!auth.accessToken){
            return;
        }
        const request = dispatch(fetchOrders(auth.accessToken));
        // the orders already rated keep their stars filled
        dispatch(fetchShippingExperiences(auth.accessToken));
        dispatch(fetchMyReturns(auth.accessToken));
        return ()=>{
            request.abort();      // skip a stale response
        };
    },[auth.email])

    // Fast Delivery · arrives by Jul 28 , the date only while the order is on its way
    function deliveryText(order:OrderType){
        // an order with no delivery charge is free , whatever option it was placed with
        const label = (order.deliveryFee ?? 0)===0 ? 'Free delivery' : deliveryOptions.find((option)=>option.value===(order.deliveryOption ?? 'free'))?.label ?? 'Free';
        if(!order.expectedDelivery || order.status==='delivered' || order.status==='cancelled'){
            return label;
        }
        return `${label} · arrives by ${new Date(order.expectedDelivery).toLocaleDateString('en-US' , {month:'short' , day:'numeric'})}`;
    }

    function handleCancel(order:OrderType){
        dispatch(cancelOrder({id:order._id , token:auth.accessToken ?? ''}));
    }

    function handleCancelReturn(request:ReturnRequest){
        dispatch(cancelReturnRequest({id:request._id , token:auth.accessToken ?? ''}));
    }

    // the cart opens only when something went in , otherwise the toast explains and the shopper stays here
    async function handleReorder(order:OrderType){
        try{
            const result = await dispatch(reorderItems({items:order.items , token:auth.accessToken ?? ''})).unwrap();
            if(result.added > 0){
                navigate('/cart');
            }
        }
        catch{
            // the thunk already showed the toast
        }
    }

    return(
        <>
            <section id="order-page" className="pb-[120px] bg-[#F6F6F6] pt-[40px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <div id="order" className="container flex flex-col gap-[16px] bg-[#F6F6F6]">
                    {error!=='' && <p className="red-text">orders could not load , try again later</p>}
                    {loading && additional.length===0 && <p className="text-muted-sm"><i className="fa-solid fa-spinner"></i> loading your orders</p>}
                    {!auth.accessToken ?
                        <EmptyState alt="No orders yet" title="No orders to show" text="Sign in to see your orders" label="Sign in" to="/login"></EmptyState>
                        : !loading && error==='' && additional.length===0 && <EmptyState alt="No orders yet" title="No orders yet" text="Looks like you haven't placed an order yet" label="Start shopping" to="/"></EmptyState>
                    }

                    {/* <div className="flex flex-col gap-[30px] max-lg:gap-[20px]">
                        {additional.map((order)=>(
                            <div key={order._id} data-aos="fade-up" data-aos-once={true} data-aos-offset={100} data-aos-duration={1000} className="card overflow-hidden">
                               
                                <div className="card-head bg-[var(--bg-soft)] max-md:flex-wrap max-sm:px-[16px]">
                                    <div className="flex flex-col gap-[3px]">
                                        <p className="label">Order #{order._id.slice(-6).toUpperCase()}</p>
                                        <p className="text-muted-sm">Placed on {new Date(order.createdAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</p>
                                    </div>
                                    {order.status==='cancelled' ?
                                        <span className="badge-danger capitalize">{order.status}</span>
                                        :
                                        <div className="w-[45%] max-md:w-[100%] flex">
                                            {orderSteps.map((step , index)=>(
                                                <div key={step} className="w-[33.33%] flex flex-col items-center gap-[8px]">
                                                    <div className="w-[100%] flex items-center">
                                                        <span className={index===0 ? 'flex-1' : trackLine(order.status , index)}></span>
                                                        <span className={trackDot(order.status , index)}></span>
                                                        <span className={index===orderSteps.length-1 ? 'flex-1' : trackLine(order.status , index+1)}></span>
                                                    </div>
                                                    <p className={`${index <= orderSteps.indexOf(order.status) ? 'label' : 'text-muted-sm'} capitalize`}>{step}</p>
                                                </div>
                                            ))}
                                        </div>
                                    }
                                </div>

                                <div className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                                    <div className="flex items-stretch gap-[20px] max-md:flex-col">
                                        <div className="w-[50%] max-md:w-[100%] min-w-0 flex flex-col gap-[4px] p-[16px] rounded-[12px] bg-[var(--bg-soft)]">
                                            <p className="text-muted-sm">Deliver to</p>
                                            <p className="font-bold">{order.address.name}</p>
                                            <p className="fact-value">{order.address.address}{order.address.landmark ? ` , ${order.address.landmark}` : ''}</p>
                                            <p className="fact-value">{order.address.city}{order.address.state ? ` , ${order.address.state}` : ''} {order.address.pincode}</p>
                                            <p className="fact-value"><i className="fa-solid fa-phone fa-fw"></i> {order.address.phone}</p>
                                        </div>
                                        <div className="w-[50%] max-md:w-[100%] min-w-0 flex flex-col justify-center gap-[8px] p-[16px] rounded-[12px] bg-[var(--bg-soft)]">
                                            <div className="flex justify-between items-baseline gap-[16px]"><span className="text-muted-sm shrink-0">Payment</span><span className="fact-value text-right">{paymentOptions.find((option)=>option.value===order.paymentMethod)?.label ?? 'Not recorded'}</span></div>
                                            <div className="flex justify-between items-baseline gap-[16px]"><span className="text-muted-sm shrink-0">Delivery</span><span className="fact-value text-right">{deliveryOptions.find((option)=>option.value===(order.deliveryOption ?? 'free'))?.label}{(order.deliveryFee ?? 0) > 0 ? ` (₹ ${wholeRupees(order.deliveryFee ?? 0)})` : ''}</span></div>
                                            {order.expectedDelivery && <div className="flex justify-between items-baseline gap-[16px]"><span className="text-muted-sm shrink-0">Arrives by</span><span className="fact-value text-right">{new Date(order.expectedDelivery).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</span></div>}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap justify-between gap-y-[12px]">
                                        {order.items.map((i)=>(
                                            <div key={i.product} className="w-[48%] max-md:w-[100%] min-w-0 flex items-center gap-[16px] max-sm:gap-[12px]">
                                                <div className="w-[64px] shrink-0 p-[6px] rounded-[12px] bg-[var(--bg-soft)]"><img src={i.image} alt={i.title} className="block w-full aspect-square object-contain"></img></div>
                                                <div className="flex flex-col gap-[3px] flex-1 min-w-0">
                                                    <p className="card-title">{i.title}</p>
                                                    <p className="text-muted-sm">Qty {i.quantity} × ₹ {wholeRupees(i.price)}</p>
                                                </div>
                                                <p className="font-bold whitespace-nowrap">₹ {wholeRupees(i.price * i.quantity)}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-col gap-[12px] pt-[16px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
                                        {(order.discount ?? 0) > 0 && <div className="flex justify-between items-center gap-[16px]"><span className="text-muted-sm">Discount ({order.promoCode})</span><span className="green-text">− ₹ {wholeRupees(order.discount ?? 0)}</span></div>}
                                        <div className="flex justify-between items-center gap-[16px] max-sm:flex-col max-sm:items-stretch">
                                            <div className="flex items-center gap-[16px] max-sm:justify-between"><span className="label">Total</span><span className="price">₹ {wholeRupees(order.total)}</span></div>
                                            {order.status==='placed' && <Button onClick={()=>setCancel(order)} isDisabled={savingId===order._id} label="Cancel order" variant="btn-outline" className="disabled:opacity-40"></Button>}
                                        </div>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div> */}

                    {active &&
                        <div className='flex items-start gap-[15px] max-md:flex-col max-md:items-stretch'>
                            <div className='flex flex-col w-[33%] max-lg:w-[38%] max-md:w-[100%] pt-[21px] pl-[22px] max-md:pr-[22px] max-sm:pt-[16px] max-sm:pl-[16px] max-sm:pr-[16px] rounded-[3px] bg-white soft-shadow overflow-hidden sticky top-[104px] max-md:static'>
                                <h2 className='order-history-title max-md:mb-[14px]'>Orders History</h2>
                                <div className='order-history-strip'>
                                    {additional.map((order)=>(
                                        <OrderHistoryCard key={order._id} order={order} isActive={active._id===order._id} onSelect={()=>setActive(order._id)}></OrderHistoryCard>
                                    ))}
                                </div>
                            </div>

                            <div className='flex-1 flex flex-col gap-[14px] overflow-hidden'>
                                <div className='flex flex-col pt-[20px] pr-[21px] pb-[19px] pl-[21px] max-sm:pt-[16px] max-sm:pr-[16px] max-sm:pb-[16px] max-sm:pl-[16px] rounded-[3px] bg-white soft-shadow'>
                                    <div className='flex justify-between items-start gap-[16px] mb-[25px] max-sm:flex-col max-sm:gap-[4px] max-sm:mb-[20px]'>
                                        <h2 className='order-history-title pt-[2px]'>Order #{active._id.slice(-6).toUpperCase()}</h2>
                                        <p className='order-detail-placed'>Placed on {orderDate(active.createdAt)}</p>
                                    </div>

                                    <div className='flex flex-col gap-[22px]'>
                                        {active.items.map((item)=>(
                                            <OrderItemCard key={item.product} item={item}></OrderItemCard>
                                        ))}

                                        {/* the delivery line is for the whole order , so it shows once under the items */}
                                        <p className='order-item-shipping'>{active.status==='cancelled' ? <><i className='bi bi-x-circle'></i> Order canceled, nothing will be delivered</> : active.status==='delivered' ? <><i className='bi bi-check2'></i> Delivered</> : <>Delivery: <i className='bi bi-truck'></i> {deliveryText(active)}</>}{active.status==='placed' && <Button onClick={()=>setCancel(active)} isDisabled={savingId===active._id} label="Cancel order" variant="btn-outline btn-outline-sm" className="ml-auto disabled:opacity-40"></Button>}{(active.status==='delivered' || active.status==='cancelled') && <span className="ml-auto flex flex-wrap items-center gap-[10px]">{isReturnOpen(active) && <Button onClick={()=>setReturnOrder(active)} icon="fa-solid fa-rotate-left" label="Return items" variant="btn-outline btn-outline-sm" className="gap-[8px]"></Button>}<Button onClick={()=>handleReorder(active)} isDisabled={isReordering} icon="fa-solid fa-rotate-right" label="Reorder" variant="btn-outline btn-outline-sm" className="gap-[8px] disabled:opacity-40"></Button></span>}</p>
                                    </div>
                                </div>

                                {activeReturns.map((request)=>(
                                    <ReturnRequestCard key={request._id} request={request} isSaving={returnSavingId===request._id} onCancel={()=>setCancelReturn(request)}></ReturnRequestCard>
                                ))}

                                {/* the key gives each delivered order its own rating */}
                                {active.status==='delivered' && <ShippingExperienceCard key={active._id} orderId={active._id}></ShippingExperienceCard>}

                                <OrderDetailsCard order={active}></OrderDetailsCard>
                            </div>
                        </div>
                    }
                </div>
            </section>

            {useReturnOrder && <ReturnModal order={useReturnOrder} onClose={()=>setReturnOrder(null)}></ReturnModal>}
            {useCancelReturn && <ConfirmModal icon="fa-ban" title="Cancel return request?" text={`Return #${useCancelReturn._id.slice(-6).toUpperCase()} will be cancelled. You can ask again while the return window is open.`} label="Yes, cancel request" variant="btn-danger" action={()=>handleCancelReturn(useCancelReturn)} onClose={()=>setCancelReturn(null)}></ConfirmModal>}
            {useCancel && <ConfirmModal icon="fa-ban" title="Cancel order?" text={`Order #${useCancel._id.slice(-6).toUpperCase()} will be cancelled. This cannot be undone.`} label="Yes, cancel order" variant="btn-danger" action={()=>handleCancel(useCancel)} onClose={()=>setCancel(null)}></ConfirmModal>}
        </>
    )
}
