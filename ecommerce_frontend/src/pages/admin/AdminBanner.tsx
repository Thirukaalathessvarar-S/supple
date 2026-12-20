import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchBanners} from '../../store/asyncThunk/bannerThunk.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {BannerView} from '../../components/modal/BannerView.tsx'
import {BannerModal} from '../../components/modal/BannerModal.tsx'
import {DeleteBannerModal} from '../../components/modal/DeleteBannerModal.tsx'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {Banner} from '../../interfaces/types.ts'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Button} from '../../components/common/Button.tsx'
import {bannerHeadline , isLiveBanner , bannerStatus} from '../../utils/banner.ts'

const pageSize = 10;

function formatDate(date:string | undefined){
    return date ? new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'}) : '-';
}

export function AdminBanner(){
    const dispatch = useDispatch<AppDispatch>();
    const {items , loading , error} = useSelector((state:RootState)=>state.banner);
    const [search] = useState<string>('');
    const [useView , setView] = useState<Banner | null>(null);
    const [isOpen , setOpen] = useState<boolean>(false);
    const [useEdit , setEdit] = useState<Banner | null>(null);
    const [useDelete , setDelete] = useState<Banner | null>(null);

    const filteredBanners = items.filter((banner)=>bannerHeadline(banner).toLowerCase().includes(search.trim().toLowerCase()));
    // newest first , a mongo _id starts with its creation time so a bigger _id is a newer banner
    filteredBanners.sort((a , b)=>b._id.localeCompare(a._id));
    const {currentPage , totalPages , start , setPage} = usePagination(filteredBanners.length , pageSize);
    const visibleBanners = filteredBanners.slice(start , start + pageSize);

    useEffect(()=>{
        dispatch(fetchBanners());
    },[])

    function handleAdd(){
        setEdit(null);
        setOpen(true);
    }

    function handleEdit(banner:Banner){
        setEdit(banner);
        setOpen(true);
    }

    function handleClose(){
        setOpen(false);
        setEdit(null);
    }

    return(
        <>
            <AdminPageHeader crumb="Banner" title="Banner" subtitle="Manage the banners shown on the home page." action={<Button aos="fade-left" aosDuration={1300} onClick={handleAdd} icon="fa-solid fa-plus" label="Add Banner" className="gap-[8px]"></Button>}></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">banners could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-banner" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1 min-w-0">Banner</span>
                        <span className="w-[16%] max-md:hidden">Small heading</span>
                        <span className="w-[18%] max-sm:w-[34%]">Status</span>
                        <span className="w-[16%] max-sm:hidden">Added</span>
                        <span className="w-[14%] max-md:w-[24%] max-sm:w-[30%]">Actions</span>
                    </div>

                    {loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading banners</p>}
                    {!loading && error==='' && visibleBanners.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">{items.length===0 ? 'No banners yet' : 'No banners match your search'}</p>}

                    {visibleBanners.map((banner)=>(
                        <div key={banner._id} onClick={()=>setView(banner)} title="Show details" className="product-row cursor-pointer">
                            <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                {banner.topImage ?
                                    <img src={banner.topImage} alt={banner.topImageAlt} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>
                                    : <span title="No image" className="w-[40px] h-[40px] shrink-0 flex items-center justify-center rounded-[10px] bg-[var(--tint)] muted-soft max-sm:hidden"><i className="fa-solid fa-font"></i></span>
                                }
                                <p className="card-title truncate min-w-0">{bannerHeadline(banner)}</p>
                            </div>
                            <span className="label w-[16%] max-md:hidden truncate">{banner.eyebrow || '-'}</span>
                            {/* an old layout banner is not shown on the home page , the tag tells the admin to edit it */}
                            <span className="w-[18%] max-sm:w-[34%] overflow-hidden">{isLiveBanner(banner) ? <span className="label">{bannerStatus(banner)} · {banner.boxImage ? '3 images' : '2 images'}</span> : <span className="tag">Hidden , old layout</span>}</span>
                            <span className="text-muted-sm w-[16%] max-sm:hidden">{formatDate(banner.createdAt)}</span>
                            {/* edit and delete stay on this row , so their clicks do not open the details */}
                            <span onClick={(event)=>event.stopPropagation()} className="w-[14%] max-md:w-[24%] max-sm:w-[30%] flex justify-start gap-[4px]">
                                <Button onClick={()=>handleEdit(banner)} title="Edit" icon="fa-solid fa-pen" variant="btn-icon btn-icon-slim"></Button>
                                <Button onClick={()=>setDelete(banner)} title="Delete" icon="fa-solid fa-trash text-red-600" variant="btn-icon btn-icon-slim"></Button>
                            </span>
                        </div>
                    ))}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleBanners.length} total={filteredBanners.length} onPage={setPage}></Pagination>
            </section>

            {isOpen && <BannerModal banner={useEdit} onClose={handleClose}></BannerModal>}
            {useDelete && <DeleteBannerModal banner={useDelete} onClose={()=>setDelete(null)}></DeleteBannerModal>}
            {useView && <BannerView banner={useView} onClose={()=>setView(null)}></BannerView>}
        </>
    )
}
