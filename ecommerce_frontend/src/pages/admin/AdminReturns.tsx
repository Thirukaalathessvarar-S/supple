import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchAdminReturns , setReturnStatus} from '../../store/asyncThunk/returnRequestThunk.ts'
import {returnNextSteps , returnReasons , returnStatusFilter , returnStatusOptions} from '../../constants/returnOptions.ts'
import {orderDate} from '../../utils/orderDate.ts'
import {cardImage} from '../../utils/cardImage.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import {orderLabel} from '../../utils/orderLabel.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {AdminReturnRequest , ReturnDecision} from '../../interfaces/types.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Input} from '../../components/common/Input.tsx'
import {Select} from '../../components/common/Select.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {ReturnApproveModal} from '../../components/modal/ReturnApproveModal.tsx'
import {ReturnRejectModal} from '../../components/modal/ReturnRejectModal.tsx'
import {ReturnReceivedModal} from '../../components/modal/ReturnReceivedModal.tsx'

const pageSize = 8;

export function AdminReturns(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const arrivals = useSelector((state:RootState)=>state.notification.arrivals);
    const openedArrivals = useRef<number>(arrivals);
    const {all:requests , allLoading:loading , allError:error , savingId} = useSelector((state:RootState)=>state.returnRequest);
    const [search , setSearch] = useState<string>('');
    const [useStatus , setStatus] = useState<string>('requested');
    const [useRequest , setRequest] = useState<string>('');
    // every status change asks first , reject asks for a note and received asks about the stock
    const [useDecision , setDecision] = useState<ReturnDecision | null>(null);
    const [useReject , setReject] = useState<AdminReturnRequest | null>(null);
    const [useApprove , setApprove] = useState<AdminReturnRequest | null>(null);
    const [useReceived , setReceived] = useState<AdminReturnRequest | null>(null);

    const requestedCount = requests.filter((request)=>request.status==='requested').length;

    const filteredRequests = requests.filter((request)=>{
        const text = search.trim().toLowerCase();
        const words = `${request.user?.name ?? ''} ${request.user?.email ?? ''} ${orderLabel({_id:request.order , orderNumber:request.orderNumber})} ${request.items.map((item)=>item.title).join(' ')}`.toLowerCase();
        const isStatusMatch = useStatus==='' || request.status===useStatus;
        return words.includes(text) && isStatusMatch;
    });
    const {currentPage , totalPages , start , setPage} = usePagination(filteredRequests.length , pageSize);      // a status change can empty the last page
    const visibleRequests = filteredRequests.slice(start , start + pageSize);

    useEffect(()=>{
        dispatch(fetchAdminReturns(auth.accessToken ?? ''));
    },[])

    // the admin stream brought a new return , so the list loads again without a reload
    useEffect(()=>{
        if(arrivals===openedArrivals.current){
            return;
        }
        dispatch(fetchAdminReturns(auth.accessToken ?? ''));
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

    function handleRow(request:AdminReturnRequest){
        setRequest(useRequest===request._id ? '' : request._id);
    }

    // the select shows the saved status , so a closed window or a failed change goes back on its own
    function handleStatus(request:AdminReturnRequest , status:string){
        if(status==='approved'){
            setApprove(request);
        }
        if(status==='refunded'){
            setDecision({request , status});
        }
        if(status==='rejected'){
            setReject(request);
        }
        if(status==='received'){
            setReceived(request);
        }
    }

    function handleDecision(decision:ReturnDecision){
        dispatch(setReturnStatus({id:decision.request._id , body:{status:decision.status} , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <AdminPageHeader crumb="Returns" title="Returns" subtitle="Review return requests, confirm when items arrive and mark refunds sent." action={<span data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="tag">{requestedCount} requested</span>}></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">returns could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-returns" className="card overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-wrap gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="flex-1 max-md:flex-none max-md:w-[100%]">
                        <Input type="search" name="search" placeholder="search by shopper , product or order number" onChange={(field)=>handleSearch(field.value)}></Input>
                    </div>
                    <div className="w-[26%] max-md:w-[100%]">
                        <Select name="statusFilter" title="Status" defaultValue="requested" options={returnStatusFilter} onChange={handleStatusFilter}></Select>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1">Return</span>
                        <span className="w-[24%] max-md:hidden">Shopper</span>
                        <span className="w-[14%] max-sm:hidden">Requested</span>
                        <span className="w-[12%] max-sm:w-[22%]">Refund</span>
                        <span className="w-[20%] max-md:w-[26%] max-sm:w-[34%] text-right">Status</span>
                    </div>

                    {loading && requests.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading returns</p>}
                    {!loading && visibleRequests.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No return requests match your filters</p>}

                    {visibleRequests.map((request)=>{
                        const isOpen = useRequest===request._id;
                        const count = request.items.reduce((sum , item)=>sum + item.quantity , 0);
                        const reason = returnReasons.find((option)=>option.value===request.reason)?.label ?? request.reason;
                        const nextSteps = returnNextSteps[request.status];
                        const statusChoices = [request.status , ...nextSteps].map((status)=>({value:status , label:returnStatusOptions[status].label}));
                        return(
                            <div key={request._id} className="flex flex-col">
                                <div onClick={()=>handleRow(request)} title="Show details" className={`product-row cursor-pointer ${isOpen ? 'bg-[var(--tint)]' : ''}`}>
                                    <div className="flex-1 flex items-center gap-[12px] overflow-hidden">
                                        <img src={cardImage(request.items[0]?.image)} alt={request.items[0]?.title ?? 'returned item'} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>
                                        <div className="flex-1 flex flex-col gap-[4px] overflow-hidden">
                                            <p className="card-title truncate">#{orderLabel({_id:request.order , orderNumber:request.orderNumber})}</p>
                                            <p className="text-muted-sm wrap-anywhere">{count} {count===1 ? 'item' : 'items'} · {reason}</p>
                                        </div>
                                        <i className={`fa-solid fa-chevron-down fa-fw small-text text-[var(--muted)] shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
                                    </div>
                                    <div className="w-[24%] max-md:hidden flex flex-col gap-[4px] overflow-hidden">
                                        <p className="label wrap-anywhere">{request.user?.name ?? 'deleted user'}</p>
                                        <p className="text-muted-sm wrap-anywhere">{request.user?.email ?? '-'}</p>
                                    </div>
                                    <span className="text-muted-sm w-[14%] max-sm:hidden">{new Date(request.createdAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</span>
                                    <span className="label w-[12%] max-sm:w-[22%]">₹ {wholeRupees(request.refundAmount)}</span>
                                    {/* the status select stays on this row , so its clicks do not open the details */}
                                    <div onClick={(event)=>event.stopPropagation()} className="w-[20%] max-md:w-[26%] max-sm:w-[34%]">
                                        <Select name="status" title="Return status" value={request.status} options={statusChoices} isDisabled={savingId===request._id || nextSteps.length===0} className="disabled:opacity-40" onChange={(value)=>handleStatus(request , value)}></Select>
                                    </div>
                                </div>

                                {isOpen &&
                                    <div className="flex flex-wrap gap-[24px] py-[16px] px-[24px] max-sm:px-[16px] bg-[var(--bg-soft)] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                        <div className="flex-1 flex flex-col gap-[12px] max-md:flex-none max-md:w-[100%]">
                                            {request.items.map((item)=>(
                                                <div key={item.product} className="flex items-center gap-[12px]">
                                                    <img src={cardImage(item.image)} alt={item.title} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)]"></img>
                                                    <p className="label flex-1 wrap-anywhere">{item.title}</p>
                                                    <p className="text-muted-sm whitespace-nowrap">{item.quantity} × ₹ {wholeRupees(item.price)}</p>
                                                </div>
                                            ))}
                                            {request.note!=='' && <p className="text-muted-sm wrap-anywhere">“{request.note}”</p>}
                                        </div>
                                        <div className="w-[34%] max-md:w-[100%] flex flex-col gap-[4px]">
                                            <p className="eyebrow muted-color">Return details</p>
                                            <p className="label">{reason}</p>
                                            <p className="text-muted-sm">Order : #{orderLabel({_id:request.order , orderNumber:request.orderNumber})}</p>
                                            {/* the shopper column is hidden on small screens , so the details carry it */}
                                            <p className="text-muted-sm hidden max-md:block wrap-anywhere">Shopper : {request.user?.name ?? 'deleted user'}</p>
                                            <p className="text-muted-sm hidden max-md:block wrap-anywhere">{request.user?.email ?? '-'}</p>
                                            <p className="text-muted-sm">Requested : {orderDate(request.createdAt)}</p>
                                            <p className="text-muted-sm">{request.fullOrder ? 'Whole order returned' : 'Part of the order returned'}</p>
                                            {(request.status==='received' || request.status==='refunded') && <p className="text-muted-sm">{request.restock ? 'Items put back in stock' : 'Items kept out of stock'}</p>}
                                            {request.refundedAt && <p className="text-muted-sm">Refunded : {orderDate(request.refundedAt)}</p>}
                                            {request.adminNote!=='' && <p className="red-text wrap-anywhere">Admin note : {request.adminNote}</p>}
                                        </div>
                                    </div>
                                }
                            </div>
                        )
                    })}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleRequests.length} total={filteredRequests.length} onPage={setPage}></Pagination>
            </section>

            {useApprove && <ReturnApproveModal request={useApprove} onClose={()=>setApprove(null)}></ReturnApproveModal>}
            {useDecision && (useDecision.status==='approved' ? null
                : <ConfirmModal icon="fa-indian-rupee-sign" title="Mark as refunded?" text={`Confirm you have sent ₹ ${wholeRupees(useDecision.request.refundAmount)} to ${useDecision.request.user?.name ?? 'the shopper'}. This only records it , the money is sent by hand.`} label="Mark refunded" action={()=>handleDecision(useDecision)} onClose={()=>setDecision(null)}></ConfirmModal>
            )}
            {useReject && <ReturnRejectModal request={useReject} onClose={()=>setReject(null)}></ReturnRejectModal>}
            {useReceived && <ReturnReceivedModal request={useReceived} onClose={()=>setReceived(null)}></ReturnReceivedModal>}
        </>
    )
}
