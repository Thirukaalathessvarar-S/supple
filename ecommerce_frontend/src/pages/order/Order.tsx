import {useState , useEffect , useRef} from 'react'
import {useMediaQuery} from 'react-responsive'
import {useSelector , useDispatch} from 'react-redux'
import {useNavigate , useSearchParams} from 'react-router'
import type {RootState , AppDispatch} from '../../store/store'
import {fetchOrders , cancelOrder} from '../../store/asyncThunk/orderThunk.ts'
import {reorderItems} from '../../store/asyncThunk/cartThunk.ts'
import {fetchShippingExperiences} from '../../store/asyncThunk/shippingExperienceThunk.ts'
import {fetchMyReturns , cancelReturnRequest} from '../../store/asyncThunk/returnRequestThunk.ts'
import type {Order as OrderType , ReturnRequest} from '../../interfaces/types.ts'
import {deliveryOptions} from '../../constants/deliveryOptions.ts'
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
import {isReturnOpen} from '../../utils/returnWindow.ts'
import {isLate} from '../../utils/orderDelivery.ts'
import {OrderTimeline} from '../../components/card/OrderTimeline.tsx'
import {cancelReasons} from '../../constants/cancelReasons.ts'
import {orderStatusFilter} from '../../constants/orderStatusOptions.ts'
import {Select} from '../../components/common/Select.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'
import {orderLabel} from '../../utils/orderLabel.ts'
import {trackingLink , needsCopy} from '../../utils/trackingLink.ts'
import {CopyNumber} from '../../components/common/CopyNumber.tsx'
import {shopperCancelStatuses} from '../../constants/orderSteps.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {NeedHelp} from '../../components/card/NeedHelp.tsx'
import {InvoiceModal} from '../../components/modal/InvoiceModal.tsx'

export function Order(){
    usePageTitle('My orders');
    const detailRef = useRef<HTMLDivElement | null>(null);
    const isStacked = useMediaQuery({
        maxWidth:767
    })
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    // a notification opens the page with the order it is about , /order?id=...
    const auth = useSelector((state:RootState)=>state.auth);
    const {items:additional , loading , error , savingId} = useSelector((state:RootState)=>state.order);
    const isReordering = useSelector((state:RootState)=>state.cart.isReordering);
    const [useCancel , setCancel] = useState<OrderType | null>(null);
    // the open order lives in the url , so each order has its own address and back works between them
    const [searchParams , setSearchParams] = useSearchParams();
    const active = additional.find((order)=>order._id===searchParams.get('id')) ?? additional[0];
    const [useStatus , setStatus] = useState<string>('');
    const listedOrders = additional.filter((order)=>useStatus==='' || order.status===useStatus);
    const {items:returns , savingId:returnSavingId} = useSelector((state:RootState)=>state.returnRequest);
    const [useReturnOrder , setReturnOrder] = useState<OrderType | null>(null);
    const [useCancelReturn , setCancelReturn] = useState<ReturnRequest | null>(null);
    const [useInvoice , setInvoice] = useState<OrderType | null>(null);
    const activeReturns = returns.filter((request)=>request.order===active?._id);
    // every piece is already in a live return , so there is nothing left to return
    const liveReturns = activeReturns.filter((request)=>request.status!=='rejected' && request.status!=='cancelled');
    const isAllReturned = active ? active.items.every((item)=>liveReturns.reduce((sum , request)=>sum + (request.items.find((line)=>line.product===item.product)?.quantity ?? 0) , 0) >= item.quantity) : false;

    useEffect(()=>{
        if(!auth.accessToken){
            return;
        }
        const request = dispatch(fetchOrders(auth.accessToken));
        // the orders already rated keep their stars filled
        dispatch(fetchShippingExperiences(auth.accessToken));
        dispatch(fetchMyReturns(auth.accessToken));
        // the store contact for need help and the return address
        dispatch(fetchSetting());
        return ()=>{
            request.abort();      // skip a stale response
        };
    },[auth.email])

    // Fast Delivery · arrives by Jul 28 , the date only while the order is on its way
    function deliveryText(order:OrderType){
        // an order with no delivery charge is free , whatever option it was placed with
        const label = (order.deliveryFee ?? 0)===0 ? 'Free delivery' : deliveryOptions.find((option)=>option.value===(order.deliveryOption ?? 'free'))?.label ?? 'Free';
        // a passed promise is not repeated , the delayed note above says what happened
        if(!order.expectedDelivery || order.status==='delivered' || order.status==='cancelled' || isLate(order)){
            return label;
        }
        return `${label} · arrives by ${new Date(order.expectedDelivery).toLocaleDateString('en-US' , {month:'short' , day:'numeric'})}`;
    }

    function setActive(id:string){
        setSearchParams({id} , {replace:true});
        // the list sits above the details on phones , so the picked order scrolls into view
        if(isStacked){
            detailRef.current?.scrollIntoView({behavior:'smooth' , block:'start'});
        }
    }

    // who cancelled , when and why , in words the shopper understands
    function cancelText(order:OrderType){
        const day = order.cancelledAt ? ` on ${new Date(order.cancelledAt).toLocaleDateString('en-US' , {month:'short' , day:'numeric'})}` : '';
        if(order.cancelledBy==='shopper'){
            return `You cancelled this order${day}.`;
        }
        if(order.cancelledBy==='store'){
            const reason = cancelReasons.find((option)=>option.value===order.cancelReason)?.label ?? '';
            return `Cancelled by Supple${day}${reason!=='' && order.cancelReason!=='other' ? `: ${reason.toLowerCase()}` : ''}. Sorry about this.`;
        }
        return 'This order was cancelled.';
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
                                        <p className="label">Order #{orderLabel(order)}</p>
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
                                            {shopperCancelStatuses.includes(order.status) && <Button onClick={()=>setCancel(order)} isDisabled={savingId===order._id} label="Cancel order" variant="btn-outline" className="disabled:opacity-40"></Button>}
                                        </div>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div> */}

                    {active &&
                        <div className='flex items-start gap-[15px] max-md:flex-col max-md:items-stretch'>
                            <div className='flex flex-col w-[33%] max-lg:w-[38%] max-md:w-[100%] pt-[21px] pl-[22px] max-md:pr-[22px] max-sm:pt-[16px] max-sm:pl-[16px] max-sm:pr-[16px] rounded-[3px] bg-white soft-shadow overflow-hidden sticky top-[104px] max-md:static'>
                                <div className='flex justify-between items-center gap-[12px] pr-[22px] max-md:pr-[0px] mb-[10px] max-md:mb-[14px]'>
                                    <h2 className='order-history-title'>Order history</h2>
                                    <div className='w-[48%] max-md:w-[40%] max-sm:w-[50%]'><Select name="historyStatus" value={useStatus} onChange={(value)=>setStatus(value)} title="Show orders" options={orderStatusFilter}></Select></div>
                                </div>
                                {listedOrders.length===0 && <p className='text-muted-sm pb-[20px]'>No orders with this status</p>}
                                <div className='order-history-strip'>
                                    {listedOrders.map((order)=>(
                                        <OrderHistoryCard key={order._id} order={order} isActive={active._id===order._id} onSelect={()=>setActive(order._id)}></OrderHistoryCard>
                                    ))}
                                </div>
                            </div>

                            <div ref={detailRef} className='flex-1 flex flex-col gap-[14px] overflow-hidden scroll-mt-[100px]'>
                                <div className='flex flex-col pt-[20px] pr-[21px] pb-[19px] pl-[21px] max-sm:pt-[16px] max-sm:pr-[16px] max-sm:pb-[16px] max-sm:pl-[16px] rounded-[3px] bg-white soft-shadow'>
                                    <div className='flex justify-between items-start gap-[16px] mb-[25px] max-sm:flex-col max-sm:gap-[4px] max-sm:mb-[20px]'>
                                        <h2 className='order-history-title pt-[2px]'>Order #{orderLabel(active)}</h2>
                                        <p className='order-detail-placed'>Placed on {orderDate(active.createdAt)}</p>
                                    </div>

                                    <div className='flex flex-col gap-[22px]'>
                                        {/* a late order says so , with an apology , instead of showing a promise that has passed */}
                                        {isLate(active) &&
                                            <div className='order-note order-note-alert self-start max-sm:self-stretch'>
                                                <p className='font-bold'>Delayed</p>
                                                <p>Sorry, this order is taking longer than the {new Date(active.expectedDelivery ?? '').toLocaleDateString('en-US' , {month:'short' , day:'numeric'})} we promised. {active.status==='placed' || active.status==='packed' ? 'We will email you as soon as it ships.' : 'It is with the courier and on its way to you.'}</p>
                                            </div>
                                        }
                                        {active.status==='cancelled' &&
                                            <div className='order-note order-note-alert self-start max-sm:self-stretch'>
                                                <p className='font-bold'>{cancelText(active)}</p>
                                                {active.paymentMethod==='cod' && <p>Nothing was charged, it was cash on delivery.</p>}
                                                {(active.pointsUsed ?? 0) > 0 && <p>The {active.pointsUsed} points you used are back in your account.</p>}
                                            </div>
                                        }

                                        {active.items.map((item)=>(
                                            <OrderItemCard key={item.product} item={item}></OrderItemCard>
                                        ))}

                                        {/* the delivery line is for the whole order , so it shows once under the items */}
                                        <p className='order-item-shipping'>{active.status==='cancelled' ? <><i className='bi bi-x-circle'></i> Order cancelled</> : active.status==='delivered' ? <><i className='bi bi-check2'></i> Delivered</> : <>Delivery: <i className='bi bi-truck'></i> {deliveryText(active)}</>}{(active.status==='delivered' || active.status==='cancelled') && <span className="ml-auto flex flex-wrap items-center gap-[10px]">{isReturnOpen(active) && !isAllReturned && <Button onClick={()=>setReturnOrder(active)} icon="fa-solid fa-rotate-left" label="Return items" variant="btn-outline btn-outline-sm" className="gap-[8px]"></Button>}<Button onClick={()=>handleReorder(active)} isDisabled={isReordering} icon="fa-solid fa-rotate-right" label="Reorder" variant="btn-outline btn-outline-sm btn-tone-success" className="gap-[8px] disabled:opacity-40"></Button></span>}</p>

                                        {(active.status==='shipped' || active.status==='out_for_delivery') && (active.courier || active.trackingNumber) && <div className='order-note'><span>Courier: <span className='font-bold'>{active.courier || 'not named'}</span>{active.trackingNumber && <> · Tracking number: <span className='font-bold select-all'>{active.trackingNumber}</span></>}{trackingLink(active.courier , active.trackingNumber)!=='' && <> · <a href={trackingLink(active.courier , active.trackingNumber)} target="_blank" rel="noreferrer" className='link'>Track your parcel</a></>}</span>{needsCopy(active.courier , active.trackingNumber) && <div className='flex flex-wrap items-center gap-[8px]'><span>Copy the number , then paste it on the courier's page.</span><CopyNumber key={active._id} number={active.trackingNumber ?? ''}></CopyNumber></div>}</div>}
                                        {active.status!=='cancelled' && <OrderTimeline order={active}></OrderTimeline>}

                                        {/* cancel on the left , the invoice on the right */}
                                        {active.status!=='cancelled' &&
                                            <div className='flex flex-wrap justify-between items-center gap-[12px]'>
                                                <span>{shopperCancelStatuses.includes(active.status) && <Button onClick={()=>setCancel(active)} isDisabled={savingId===active._id} label="Cancel order" variant="btn-outline btn-outline-sm btn-tone-danger" className="disabled:opacity-40"></Button>}</span>
                                                <Button onClick={()=>setInvoice(active)} icon="fa-solid fa-file-invoice" label="Download invoice" variant="btn-outline btn-outline-sm btn-tone-trust" className="gap-[8px]"></Button>
                                            </div>
                                        }
                                        {active.status!=='delivered' || isReturnOpen(active) ? <NeedHelp order={active}></NeedHelp> : null}
                                    </div>
                                </div>

                                {activeReturns.map((request)=>(
                                    <ReturnRequestCard key={request._id} request={request} deliveryFee={active.deliveryFee ?? 0} isSaving={returnSavingId===request._id} onCancel={()=>setCancelReturn(request)}></ReturnRequestCard>
                                ))}

                                {/* the key gives each delivered order its own rating */}
                                {active.status==='delivered' && <ShippingExperienceCard key={active._id} orderId={active._id}></ShippingExperienceCard>}

                                <OrderDetailsCard order={active}></OrderDetailsCard>
                            </div>
                        </div>
                    }
                </div>
            </section>

            {useInvoice && <InvoiceModal order={useInvoice} kind="invoice" onClose={()=>setInvoice(null)}></InvoiceModal>}
            {useReturnOrder && <ReturnModal order={useReturnOrder} onClose={()=>setReturnOrder(null)}></ReturnModal>}
            {useCancelReturn && <ConfirmModal icon="fa-ban" title="Cancel return request?" text={`Your return for #${orderLabel({_id:useCancelReturn.order , orderNumber:useCancelReturn.orderNumber})} will be cancelled. You can ask again while the return window is open.`} label="Yes, cancel request" variant="btn-danger" action={()=>handleCancelReturn(useCancelReturn)} onClose={()=>setCancelReturn(null)}></ConfirmModal>}
            {useCancel && <ConfirmModal icon="fa-ban" title="Cancel order?" text={`Order #${orderLabel(useCancel)} will be cancelled. This cannot be undone.`} label="Yes, cancel order" variant="btn-danger" action={()=>handleCancel(useCancel)} onClose={()=>setCancel(null)}></ConfirmModal>}
        </>
    )
}
