import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchAdminProducts} from '../../store/asyncThunk/adminProductThunk.ts'
import {fetchReviews , setReviewStatus , setReviewsStatus} from '../../store/asyncThunk/reviewThunk.ts'
import {ChoiceInput} from '../../components/button/ChoiceInput.tsx'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {AdminReview , ReviewStatus , ReviewDecision} from '../../interfaces/types.ts'
import {ReviewPhotos} from '../../components/common/ReviewPhotos.tsx'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {Select} from '../../components/common/Select.tsx'

const pageSize = 8;

// old reviews were saved before moderation , they are already live in the shop
function reviewStatus(review:AdminReview): ReviewStatus{
    return review.status ?? 'approved';
}

function statusBadge(status:ReviewStatus){
    if(status==='approved'){
        return 'badge-discount';
    }
    if(status==='rejected'){
        return 'badge-danger';
    }
    return 'badge-warning';
}

export function AdminReviews(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const arrivals = useSelector((state:RootState)=>state.notification.arrivals);
    const openedArrivals = useRef<number>(arrivals);
    const {items:products , error} = useSelector((state:RootState)=>state.adminProduct);
    const {items:reviews , loading , error:reviewError , savingId , saving:isBulkSaving} = useSelector((state:RootState)=>state.review);
    const [search , setSearch] = useState<string>('');
    const [useStatus , setStatus] = useState<string>('pending');
    const [useReview , setReview] = useState<string>('');
    // approve and reject ask first , the status changes only after yes
    const [useDecision , setDecision] = useState<ReviewDecision | null>(null);
    // the pending rows ticked for one approve , kept by id across pages
    const [picked , setPicked] = useState<string[]>([]);
    const [isBulkOpen , setBulkOpen] = useState<boolean>(false);

    const pendingCount = reviews.filter((review)=>reviewStatus(review)==='pending').length;

    function productOf(review:AdminReview){
        return products.find((product)=>product._id===review.productId);
    }

    const filteredReviews = reviews.filter((review)=>{
        const text = search.trim().toLowerCase();
        const title = productOf(review)?.title.toLowerCase() ?? '';
        const isSearchMatch = title.includes(text) || review.reviewerName.toLowerCase().includes(text);
        const isStatusMatch = useStatus==='' || reviewStatus(review)===useStatus;
        return isSearchMatch && isStatusMatch;
    });
    filteredReviews.sort((a , b)=>(b.createdAt ?? '').localeCompare(a.createdAt ?? ''));      // newest first
    const {currentPage , totalPages , start , setPage} = usePagination(filteredReviews.length , pageSize);      // approving the last row of a page removes that page
    const visibleReviews = filteredReviews.slice(start , start + pageSize);
    const pendingOnPage = visibleReviews.filter((review)=>reviewStatus(review)==='pending').map((review)=>review._id);
    // a row that stopped being pending (approved here or in another tab) is not counted
    const pickedPending = picked.filter((id)=>reviews.some((review)=>review._id===id && reviewStatus(review)==='pending'));
    const isPageAllPicked = pendingOnPage.length > 0 && pendingOnPage.every((id)=>pickedPending.includes(id));

    useEffect(()=>{
        dispatch(fetchAdminProducts());
        dispatch(fetchReviews(auth.accessToken ?? ''));
    },[])

    // the admin stream brought a new review , so the list loads again without a reload
    useEffect(()=>{
        if(arrivals===openedArrivals.current){
            return;
        }
        dispatch(fetchReviews(auth.accessToken ?? ''));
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

    function handleRow(review:AdminReview){
        setReview(useReview===review._id ? '' : review._id);
    }

    function handleStatus(review:AdminReview , status:ReviewStatus){
        dispatch(setReviewStatus({id:review._id , status , token:auth.accessToken ?? ''}));
    }

    function handlePick(id:string){
        setPicked((prev)=>prev.includes(id) ? prev.filter((row)=>row!==id) : [...prev , id]);
    }

    function handlePickPage(){
        setPicked((prev)=>isPageAllPicked ? prev.filter((id)=>!pendingOnPage.includes(id)) : [...new Set([...prev , ...pendingOnPage])]);
    }

    async function handleBulkApprove(){
        try{
            await dispatch(setReviewsStatus({ids:pickedPending , status:'approved' , token:auth.accessToken ?? ''})).unwrap();
            setPicked([]);
        }
        catch{
            // the thunk already showed why
        }
    }

    return(
        <>
            <AdminPageHeader crumb="Reviews" title="Reviews" subtitle="Approve or reject customer reviews. Only approved reviews show in the shop." action={<span data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="tag">{pendingCount} pending</span>}></AdminPageHeader>

            {(error!=='' || reviewError!=='') && <p className="red-text mb-[16px]">some data could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-reviews" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-wrap gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="flex-1 min-w-0 max-md:flex-none max-md:w-[100%]">
                        <Input type="search" name="search" placeholder="search by product or reviewer" onChange={(field)=>handleSearch(field.value)}></Input>
                    </div>
                    <div className="w-[26%] max-md:w-[100%]">
                        <Select name="status" defaultValue="pending" onChange={(value)=>handleStatusFilter(value)} title="Status" options={[{value:'pending' , label:'Pending'} , {value:'approved' , label:'Approved'} , {value:'rejected' , label:'Rejected'} , {value:'' , label:'All statuses'}]}></Select>
                    </div>
                </div>

                {pendingOnPage.length > 0 &&
                    <div className="flex flex-wrap justify-between items-center gap-[12px] py-[12px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                        <label className="inline-flex items-center gap-[8px] cursor-pointer label">
                            <ChoiceInput type="checkbox" checked={isPageAllPicked} onChange={handlePickPage}></ChoiceInput>
                            Pick every pending review on this page
                        </label>
                        <Button onClick={()=>setBulkOpen(true)} isDisabled={pickedPending.length===0 || isBulkSaving} icon="fa-solid fa-check-double" label={`Approve picked (${pickedPending.length})`} className="gap-[8px] disabled:opacity-40"></Button>
                    </div>
                }

                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1 min-w-0">Review</span>
                        <span className="w-[20%] max-md:hidden">Reviewer</span>
                        <span className="w-[8%] max-sm:w-[14%]">Rating</span>
                        <span className="w-[12%] max-sm:hidden">Status</span>
                        <span className="w-[24%] max-md:w-[30%] max-sm:w-[34%]">Action</span>
                    </div>

                    {loading && reviews.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading reviews</p>}
                    {!loading && visibleReviews.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No reviews match your filters</p>}

                    {visibleReviews.map((review)=>{
                        const product = productOf(review);
                        const status = reviewStatus(review);
                        const isSaving = savingId===review._id;
                        const isOpen = useReview===review._id;
                        return(
                            <div key={review._id} className="flex flex-col">
                            <div onClick={()=>handleRow(review)} title="Show details" className={`product-row cursor-pointer ${isOpen ? 'bg-[var(--tint)]' : ''}`}>
                                <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                    {status==='pending' &&
                                        <span onClick={(event)=>event.stopPropagation()} title="Pick for approve" className="flex shrink-0 cursor-pointer">
                                            <ChoiceInput type="checkbox" checked={pickedPending.includes(review._id)} onChange={()=>handlePick(review._id)} className="cursor-pointer"></ChoiceInput>
                                        </span>
                                    }
                                    {product && <img src={product.images[0]} alt={product.title} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>}
                                    <div className="flex flex-col gap-[4px] min-w-0">
                                        <p className="card-title truncate">{product?.title ?? 'deleted product'}</p>
                                        <p className="text-muted-sm truncate">{review.comment ? `"${review.comment}"` : 'no comment'}</p>
                                        {(review.images?.length ?? 0) > 0 && <span className="text-muted-sm inline-flex items-center gap-[4px]"><i className="fa-regular fa-image"></i>{review.images?.length} {review.images?.length===1 ? 'photo' : 'photos'}</span>}
                                    </div>
                                </div>
                                <div className="w-[20%] max-md:hidden flex flex-col gap-[4px] min-w-0">
                                    <p className="label truncate">{review.reviewerName}{review.verified && <span title="Bought this product" className="green-text"> <i className="fa-solid fa-circle-check"></i></span>}</p>
                                    <p className="text-muted-sm truncate">{review.reviewerEmail}</p>
                                </div>
                                <span className="text-muted-sm w-[8%] max-sm:w-[14%] text-nowrap"><i className="fa-solid fa-star text-[var(--tertiary)]"></i> {review.rating}</span>
                                <span className="w-[12%] max-sm:hidden"><span className={`${statusBadge(status)} capitalize`}>{status}</span></span>
                                {/* the buttons stay on this row , so their clicks do not open the details */}
                                <span onClick={(event)=>event.stopPropagation()} className="w-[24%] max-md:w-[30%] max-sm:w-[34%] flex flex-wrap justify-start gap-[8px]">
                                    {status!=='approved' &&
                                        <Button onClick={()=>setDecision({review , status:'approved'})} isDisabled={isSaving} title="Approve review" icon="fa-solid fa-check" className="gap-[8px] disabled:opacity-40"><span className="max-lg:hidden">Approve</span></Button>
                                    }
                                    {status!=='rejected' &&
                                        <Button onClick={()=>setDecision({review , status:'rejected'})} isDisabled={isSaving} title="Reject review" icon="fa-solid fa-xmark" variant="btn-outline" className="gap-[8px] disabled:opacity-40"><span className="max-lg:hidden">Reject</span></Button>
                                    }
                                </span>
                            </div>

                            {isOpen &&
                                <div className="flex flex-wrap gap-[24px] py-[16px] px-[24px] max-sm:px-[16px] bg-[var(--bg-soft)] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                    <div className="flex-1 min-w-0 flex flex-col gap-[12px] max-md:flex-none max-md:w-[100%]">
                                        <p className="eyebrow muted-color">Review</p>
                                        <p className="text-muted-sm whitespace-pre-line break-words">{review.comment ? `"${review.comment}"` : 'no comment'}</p>
                                        <ReviewPhotos images={review.images} alt={`${review.reviewerName}'s review`}></ReviewPhotos>
                                    </div>
                                    <div className="w-[34%] max-md:w-[100%] flex flex-col gap-[4px]">
                                        <p className="eyebrow muted-color">Reviewer</p>
                                        <p className="label break-words">{review.reviewerName}</p>
                                        <p className="text-muted-sm break-words">{review.reviewerEmail}</p>
                                        <p className="text-muted-sm">Product : {product?.title ?? 'deleted product'}</p>
                                        <p className="text-muted-sm">Rating : {review.rating} of 5</p>
                                        <p className="text-muted-sm">Written on {new Date(review.createdAt).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'})}</p>
                                        {review.verified ?
                                            <span title="Bought this product" className="green-text inline-flex items-center gap-[4px]"><i className="fa-solid fa-circle-check"></i>Verified buyer</span>
                                            : <p className="text-muted-sm">Not a verified buyer</p>
                                        }
                                    </div>
                                </div>
                            }
                            </div>
                        )
                    })}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleReviews.length} total={filteredReviews.length} onPage={setPage}></Pagination>
            </section>
            {isBulkOpen && <ConfirmModal icon="fa-check-double" title="Approve picked reviews?" text={`${pickedPending.length} ${pickedPending.length===1 ? 'review' : 'reviews'} will show in the shop.`} label="Approve" action={handleBulkApprove} onClose={()=>setBulkOpen(false)}></ConfirmModal>}
            {useDecision && (useDecision.status==='approved' ?
                <ConfirmModal icon="fa-check" title="Approve review?" text={`${useDecision.review.reviewerName}'s review will show in the shop.`} label="Approve" action={()=>handleStatus(useDecision.review , 'approved')} onClose={()=>setDecision(null)}></ConfirmModal>
                : <ConfirmModal icon="fa-xmark" title="Reject review?" text={`${useDecision.review.reviewerName}'s review will be hidden from the shop.`} label="Reject" variant="btn-danger" action={()=>handleStatus(useDecision.review , 'rejected')} onClose={()=>setDecision(null)}></ConfirmModal>
            )}
        </>
    )
}
