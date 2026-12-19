import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchTestimonials , setTestimonialStatus} from '../../store/asyncThunk/testimonialThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {AdminTestimonial , ReviewStatus , TestimonialDecision} from '../../interfaces/types.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'

const pageSize = 8;

function statusBadge(status:ReviewStatus){
    if(status==='approved'){
        return 'badge-discount';
    }
    if(status==='rejected'){
        return 'badge-danger';
    }
    return 'badge-warning';
}

export function AdminTestimonials(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {all:testimonials , allLoading:loading , allError:error , savingId} = useSelector((state:RootState)=>state.testimonial);
    const [search , setSearch] = useState<string>('');
    const [useStatus , setStatus] = useState<string>('pending');
    // approve and reject ask first , the status changes only after yes
    const [useDecision , setDecision] = useState<TestimonialDecision | null>(null);

    const pendingCount = testimonials.filter((testimonial)=>testimonial.status==='pending').length;

    const filteredTestimonials = testimonials.filter((testimonial)=>{
        const text = search.trim().toLowerCase();
        const isSearchMatch = testimonial.name.toLowerCase().includes(text) || testimonial.location.toLowerCase().includes(text) || testimonial.comment.toLowerCase().includes(text);
        const isStatusMatch = useStatus==='' || testimonial.status===useStatus;
        return isSearchMatch && isStatusMatch;
    });
    filteredTestimonials.sort((a , b)=>(b.createdAt ?? '').localeCompare(a.createdAt ?? ''));      // newest first
    const {currentPage , totalPages , start , setPage} = usePagination(filteredTestimonials.length , pageSize);      // approving the last row of a page removes that page
    const visibleTestimonials = filteredTestimonials.slice(start , start + pageSize);

    useEffect(()=>{
        dispatch(fetchTestimonials(auth.accessToken ?? ''));
    },[])

    // every filter change goes back to page 1 , the old page may not exist anymore
    function handleSearch(value:string){
        setSearch(value);
        setPage(1);
    }

    function handleStatusFilter(value:string){
        setStatus(value);
        setPage(1);
    }

    function handleStatus(testimonial:AdminTestimonial , status:ReviewStatus){
        dispatch(setTestimonialStatus({id:testimonial._id , status , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <AdminPageHeader crumb="Testimonials" title="Testimonials" subtitle="Approve or reject shopper testimonials. Only approved ones show on the home page." action={<span data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="tag">{pendingCount} pending</span>}></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">testimonials could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-testimonials" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-wrap gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="flex-1 min-w-0 max-md:flex-none max-md:w-[100%]">
                        <Input type="search" name="search" placeholder="search by name , place or comment" onChange={(field)=>handleSearch(field.value)}></Input>
                    </div>
                    <div className="w-[26%] max-md:w-[100%]">
                        <select name="status" defaultValue="pending" onChange={(event)=>handleStatusFilter(event.target.value)} title="Status" className="input select">
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="">All statuses</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1 min-w-0">Testimonial</span>
                        <span className="w-[20%] max-md:hidden">Shopper</span>
                        <span className="w-[8%] max-sm:w-[14%]">Rating</span>
                        <span className="w-[12%] max-sm:hidden">Status</span>
                        <span className="w-[24%] max-md:w-[30%] max-sm:w-[34%]">Action</span>
                    </div>

                    {loading && testimonials.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading testimonials</p>}
                    {!loading && visibleTestimonials.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No testimonials match your filters</p>}

                    {visibleTestimonials.map((testimonial)=>{
                        const isSaving = savingId===testimonial._id;
                        return(
                            <div key={testimonial._id} className="product-row">
                                <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                                    <p className="text-muted-sm break-words">{`"${testimonial.comment}"`}</p>
                                    <p className="text-muted-sm md:hidden truncate">{testimonial.name} , {testimonial.location}</p>
                                </div>
                                <div className="w-[20%] max-md:hidden flex flex-col gap-[4px] min-w-0">
                                    <p className="label truncate">{testimonial.name}</p>
                                    <p className="text-muted-sm truncate">{testimonial.location}</p>
                                </div>
                                <span className="text-muted-sm w-[8%] max-sm:w-[14%] text-nowrap"><i className="fa-solid fa-star text-[var(--tertiary)]"></i> {testimonial.rating}</span>
                                <span className="w-[12%] max-sm:hidden"><span className={`${statusBadge(testimonial.status)} capitalize`}>{testimonial.status}</span></span>
                                <span className="w-[24%] max-md:w-[30%] max-sm:w-[34%] flex flex-wrap justify-start gap-[8px]">
                                    {testimonial.status!=='approved' &&
                                        <Button onClick={()=>setDecision({testimonial , status:'approved'})} isDisabled={isSaving} title="Approve testimonial" icon="fa-solid fa-check" className="gap-[8px] disabled:opacity-40"><span className="max-lg:hidden">Approve</span></Button>
                                    }
                                    {testimonial.status!=='rejected' &&
                                        <Button onClick={()=>setDecision({testimonial , status:'rejected'})} isDisabled={isSaving} title="Reject testimonial" icon="fa-solid fa-xmark" variant="btn-outline" className="gap-[8px] disabled:opacity-40"><span className="max-lg:hidden">Reject</span></Button>
                                    }
                                </span>
                            </div>
                        )
                    })}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleTestimonials.length} total={filteredTestimonials.length} onPage={setPage}></Pagination>
            </section>
            {useDecision && (useDecision.status==='approved' ?
                <ConfirmModal icon="fa-check" title="Approve testimonial?" text={`${useDecision.testimonial.name}'s testimonial will show on the home page.`} label="Approve" action={()=>handleStatus(useDecision.testimonial , 'approved')} onClose={()=>setDecision(null)}></ConfirmModal>
                : <ConfirmModal icon="fa-xmark" title="Reject testimonial?" text={`${useDecision.testimonial.name}'s testimonial will be hidden from the home page.`} label="Reject" variant="btn-danger" action={()=>handleStatus(useDecision.testimonial , 'rejected')} onClose={()=>setDecision(null)}></ConfirmModal>
            )}
        </>
    )
}
