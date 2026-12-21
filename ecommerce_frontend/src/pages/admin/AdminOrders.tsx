import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useSearchParams} from 'react-router'
import {fetchAdminOrders , setOrderStatus} from '../../store/asyncThunk/adminOrderThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {AdminOrder , OrderStatus , OrderStatusChange , PrintSheet , SelectOption} from '../../interfaces/types.ts'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {CancelOrderModal} from '../../components/modal/CancelOrderModal.tsx'
import {ShipOrderModal} from '../../components/modal/ShipOrderModal.tsx'
import {cancelReasons} from '../../constants/cancelReasons.ts'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Input} from '../../components/common/Input.tsx'
import {wholeRupees} from '../../utils/rupees.ts'
import {Select} from '../../components/common/Select.tsx'
import {Button} from '../../components/common/Button.tsx'
import {nextOrderStatuses , toShipStatuses} from '../../constants/orderSteps.ts'
import {orderStatusOptions} from '../../constants/orderStatusOptions.ts'
import {orderLabel} from '../../utils/orderLabel.ts'
import {trackingLink , needsCopy} from '../../utils/trackingLink.ts'
import {CopyNumber} from '../../components/common/CopyNumber.tsx'
import {InvoiceModal} from '../../components/modal/InvoiceModal.tsx'

const pageSize = 8;

// every status with its shop label , the row select lists only the ones the order can move to
const statusChoices: SelectOption[] = (Object.keys(orderStatusOptions) as OrderStatus[]).map((status)=>({value:status , label:orderStatusOptions[status].label}));

// an order only moves forward , delivered and cancelled are final , the select lists only the statuses it allows
function canMove(from:OrderStatus , to:OrderStatus){
    if(from===to){
        return true;
    }
    return (nextOrderStatuses[from] ?? []).includes(to);
}

export function AdminOrders(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const arrivals = useSelector((state:RootState)=>state.notification.arrivals);
    const openedArrivals = useRef<number>(arrivals);
    const {items:orders , loading , error , savingId} = useSelector((state:RootState)=>state.adminOrder);
    const [search , setSearch] = useState<string>('');
    // the dashboard opens this page with ?status=to_ship
    const [searchParams] = useSearchParams();
    const [useStatus , setStatus] = useState<string>(searchParams.get('status') ?? '');
    const [useOrder , setOrder] = useState<string>('');
    const [useCancel , setCancel] = useState<AdminOrder | null>(null);
    const [useMove , setMove] = useState<OrderStatusChange | null>(null);
    const [usePrint , setPrint] = useState<PrintSheet | null>(null);

    const placedCount = orders.filter((order)=>toShipStatuses.includes(order.status)).length;

    const filteredOrders = orders.filter((order)=>{
        const text = search.trim().toLowerCase();
        const name = order.user?.name.toLowerCase() ?? '';
        const email = order.user?.email.toLowerCase() ?? '';
        const isSearchMatch = name.includes(text) || email.includes(text) || order._id.toLowerCase().includes(text) || orderLabel(order).toLowerCase().includes(text);
        // to ship covers placed and packed , both still have to leave the store
        const isStatusMatch = useStatus==='' || order.status===useStatus || (useStatus==='to_ship' && toShipStatuses.includes(order.status));
        return isSearchMatch && isStatusMatch;
    });
    const {currentPage , totalPages , start , setPage} = usePagination(filteredOrders.length , pageSize);      // a status change can empty the last page
    const visibleOrders = filteredOrders.slice(start , start + pageSize);

    useEffect(()=>{
        dispatch(fetchAdminOrders(auth.accessToken ?? ''));
    },[])

    // the admin stream brought a new order , so the list loads again without a reload
    useEffect(()=>{
        if(arrivals===openedArrivals.current){
            return;
        }
        dispatch(fetchAdminOrders(auth.accessToken ?? ''));
    },[arrivals])

    // every filter change goes back to page 1 , the old page may not exist anymore
    function handleSearch(value:string){
        setSearch(value);
        setPage(1);
    }

    function handleStatusFilter(value:string){
        setStatus(value);
        setPage(1);
    }

    // the to ship badge is a filter : one tap lists the placed and packed orders , a second tap shows all again
    function handleToShip(){
        handleStatusFilter(useStatus==='to_ship' ? '' : 'to_ship');
    }

    function handleRow(order:AdminOrder){
        setOrder(useOrder===order._id ? '' : order._id);
    }

    // the select shows the saved status , so a failed change goes back on its own
    function handleStatus(order:AdminOrder , status:OrderStatus){
        // a cancelled order puts its stock back and can not be opened again , so the modal asks first
        if(status==='cancelled'){
            setCancel(order);
            return;
        }
        // shipped and delivered ask too , the same modal as the cancel
        setMove({order , status});
    }

    function moveOrder(change:OrderStatusChange){
        dispatch(setOrderStatus({id:change.order._id , status:change.status , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <AdminPageHeader crumb="Orders" title="Orders" subtitle="Follow every order and move it from placed to delivered." action={<Button onClick={handleToShip} aos="fade-left" aosDuration={1300} title={useStatus==='to_ship' ? 'Show all orders' : 'Show orders to ship'} icon={`fa-solid ${useStatus==='to_ship' ? 'fa-xmark' : 'fa-filter'} fa-fw`} label={`${placedCount} to ship`} variant="tag" className="gap-[6px] cursor-pointer"></Button>}></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">orders could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-orders" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-wrap gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="flex-1 min-w-0 max-md:flex-none max-md:w-[100%]">
                        <Input type="search" name="search" placeholder="search by customer or order id" onChange={(field)=>handleSearch(field.value)}></Input>
                    </div>
                    <div className="w-[26%] max-md:w-[100%]">
                        <Select name="status" value={useStatus} onChange={(value)=>handleStatusFilter(value)} title="Status" options={[{value:'' , label:'All statuses'} , {value:'to_ship' , label:'To ship'} , ...statusChoices]}></Select>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1 min-w-0">Order</span>
                        <span className="w-[24%] max-md:hidden">Customer</span>
                        <span className="w-[14%] max-sm:hidden">Date</span>
                        <span className="w-[14%] max-sm:w-[20%] admin-order-total">Total</span>
                        <span className="w-[20%] max-md:w-[26%] max-sm:w-[42%] admin-order-status text-right">Status</span>
                    </div>

                    {loading && orders.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading orders</p>}
                    {!loading && visibleOrders.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No orders match your filters</p>}

                    {visibleOrders.map((order)=>{
                        const isOpen = useOrder===order._id;
                        const count = order.items.reduce((sum , item)=>sum + item.quantity , 0);
                        return(
                            <div key={order._id} className="flex flex-col">
                                <div onClick={()=>handleRow(order)} title="Show details" className={`product-row cursor-pointer ${isOpen ? 'bg-[var(--tint)]' : ''}`}>
                                    <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                        <img src={order.items[0]?.image} alt={order.items[0]?.title ?? 'order item'} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>
                                        <div className="flex flex-col gap-[4px] min-w-0">
                                            <p className="card-title truncate">#{orderLabel(order)}</p>
                                            <p className="text-muted-sm truncate">{count} {count===1 ? 'item' : 'items'}</p>
                                            {/* the customer and date columns are hidden on small screens , so they show here */}
                                            <p className="text-muted-sm truncate hidden max-md:block">{order.user?.name ?? 'deleted user'} · {new Date(order.createdAt).toLocaleDateString('en-in' , {month:'short' , day:'numeric'})}</p>
                                        </div>
                                    </div>
                                    <div className="w-[24%] max-md:hidden flex flex-col gap-[4px] min-w-0">
                                        <p className="label truncate">{order.user?.name ?? 'deleted user'}</p>
                                        <p className="text-muted-sm truncate">{order.user?.email ?? '-'}</p>
                                    </div>
                                    <span className="text-muted-sm w-[14%] max-sm:hidden">{new Date(order.createdAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</span>
                                    <span className="label w-[14%] max-sm:w-[20%] admin-order-total">₹ {wholeRupees(order.total)}</span>
                                    {/* the status select stays on this row , so its clicks do not open the details */}
                                    <div onClick={(event)=>event.stopPropagation()} className="w-[20%] max-md:w-[26%] max-sm:w-[42%] admin-order-status">
                                        <Select name="status" id={`status-${order._id}`} value={order.status} onChange={(value)=>handleStatus(order , value as OrderStatus)} isDisabled={savingId===order._id || order.status==='cancelled' || order.status==='delivered'} title="Order status" className="whitespace-nowrap disabled:opacity-40" options={statusChoices.filter((option)=>canMove(order.status , option.value as OrderStatus))}></Select>
                                    </div>
                                </div>

                                {isOpen &&
                                    <div className="flex flex-wrap gap-[24px] py-[16px] px-[24px] max-sm:px-[16px] bg-[var(--bg-soft)] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                        <div className="flex-1 min-w-0 flex flex-col gap-[12px] max-md:flex-none max-md:w-[100%]">
                                            {order.items.map((item)=>(
                                                <div key={item.product} className="flex items-center gap-[12px]">
                                                    <img src={item.image} alt={item.title} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)]"></img>
                                                    <p className="label flex-1 min-w-0 truncate">{item.title}</p>
                                                    <p className="text-muted-sm whitespace-nowrap">{item.quantity} × ₹ {wholeRupees(item.price)}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="w-[34%] max-md:w-[100%] flex flex-col gap-[4px]">
                                            <p className="eyebrow muted-color">Deliver to</p>
                                            <p className="label">{order.address.name} , {order.address.phone}</p>
                                            <p className="text-muted-sm whitespace-pre-line break-words">{order.address.address}</p>
                                            {order.address.landmark && <p className="text-muted-sm break-words">Landmark : {order.address.landmark}</p>}
                                            <p className="text-muted-sm">{order.address.city}{order.address.state ? ` , ${order.address.state}` : ''} {order.address.pincode}</p>
                                            <p className="text-muted-sm">Payment : {paymentOptions.find((option)=>option.value===order.paymentMethod)?.label ?? 'Not recorded'}</p>
                                            {/* orders placed before delivery options have no fee , they were free */}
                                            <p className="text-muted-sm">{(order.deliveryFee ?? 0) > 0 ? `Delivery fee : ₹ ${wholeRupees(order.deliveryFee ?? 0)}` : 'Delivery : Free'}</p>
                                            {(order.discount ?? 0) > 0 && <p className="text-muted-sm">Promo : {order.promoCode} (− ₹ {wholeRupees(order.discount ?? 0)})</p>}
                                            {order.expectedDelivery && <p className="text-muted-sm">Arrives by {new Date(order.expectedDelivery).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</p>}
                                            {(order.courier || order.trackingNumber) && <p className="text-muted-sm">Courier : {order.courier || '-'}{order.trackingNumber ? ` , tracking ${order.trackingNumber}` : ''}{trackingLink(order.courier , order.trackingNumber)!=='' && <> , <a href={trackingLink(order.courier , order.trackingNumber)} target="_blank" rel="noreferrer" className="link">track it</a></>}</p>}
                                            {needsCopy(order.courier , order.trackingNumber) && <div className="flex"><CopyNumber number={order.trackingNumber ?? ''}></CopyNumber></div>}
                                            <div className="flex flex-wrap gap-[8px] mt-[8px]">
                                                <Button onClick={()=>setPrint({order , kind:'invoice'})} icon="fa-solid fa-file-invoice" label="Invoice" variant="btn-outline btn-outline-sm" className="gap-[8px]"></Button>
                                                <Button onClick={()=>setPrint({order , kind:'slip'})} icon="fa-solid fa-box" label="Packing slip" variant="btn-outline btn-outline-sm" className="gap-[8px]"></Button>
                                            </div>
                                            {order.status==='cancelled' && order.cancelledBy && <p className="text-muted-sm">Cancelled by {order.cancelledBy==='shopper' ? 'the shopper' : 'the store'}{order.cancelReason ? ` : ${cancelReasons.find((option)=>option.value===order.cancelReason)?.label ?? ''}` : ''}</p>}
                                        </div>
                                    </div>
                                }
                            </div>
                        )
                    })}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleOrders.length} total={filteredOrders.length} onPage={setPage}></Pagination>
            </section>

            {useCancel && <CancelOrderModal order={useCancel} onClose={()=>setCancel(null)}></CancelOrderModal>}
            {useMove && useMove.status==='shipped' && <ShipOrderModal order={useMove.order} onClose={()=>setMove(null)}></ShipOrderModal>}
            {useMove && useMove.status!=='shipped' && <ConfirmModal icon="fa-check" title={`Mark as ${orderStatusOptions[useMove.status].label.toLowerCase()}?`} text={`Order #${orderLabel(useMove.order)} will be marked as ${orderStatusOptions[useMove.status].label.toLowerCase()}.`} label={`Yes, mark ${orderStatusOptions[useMove.status].label.toLowerCase()}`} action={()=>moveOrder(useMove)} onClose={()=>setMove(null)}></ConfirmModal>}
            {usePrint && <InvoiceModal order={usePrint.order} kind={usePrint.kind} onClose={()=>setPrint(null)}></InvoiceModal>}
        </>
    )
}
