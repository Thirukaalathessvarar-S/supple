import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchPromos , removePromo} from '../../../store/asyncThunk/promoThunk.ts'
import {resetRemoveStatus} from '../../../store/slice/promo/promoSlice.ts'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'
import {AdminPageHeader} from '../../../components/admin/AdminPageHeader.tsx'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {Promo} from '../../../interfaces/types.ts'
import {PromoForm} from './PromoForm.tsx'
import {Button} from '../../../components/common/Button.tsx'

function money(value:number){
    return `₹${value.toLocaleString('en-in' , {maximumFractionDigits:0})}`;
}

function showDate(date:string){
    return new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'});
}

function discountText(promo:Promo){
    if(promo.type==='percent'){
        return `${promo.value}% off${promo.maxDiscount ? ` up to ${money(promo.maxDiscount)}` : ''}`;
    }
    return `${money(promo.value)} off`;
}

// the same rule as the server : before its start date it is scheduled , after its end date it has expired
function promoStatus(promo:Promo){
    if(!promo.isActive){
        return {label:'Inactive' , badge:'badge-warning'};
    }
    const now = Date.now();
    if(promo.endsAt && new Date(promo.endsAt).getTime() < now){
        return {label:'Expired' , badge:'badge-danger'};
    }
    if(promo.startsAt && new Date(promo.startsAt).getTime() > now){
        return {label:'Scheduled' , badge:'badge-warning'};
    }
    return {label:'Active' , badge:'badge-discount'};
}

function datesText(promo:Promo){
    if(promo.startsAt && promo.endsAt){
        return `${showDate(promo.startsAt)} to ${showDate(promo.endsAt)}`;
    }
    if(promo.startsAt){
        return `From ${showDate(promo.startsAt)}`;
    }
    if(promo.endsAt){
        return `Until ${showDate(promo.endsAt)}`;
    }
    return 'No dates';
}

// what orders with the code came to , cancelled orders left out
function revenueText(promo:Promo){
    const orders = promo.orders ?? 0;
    return orders===0 ? 'No orders yet' : `${money(promo.revenue ?? 0)} from ${orders} ${orders===1 ? 'order' : 'orders'}`;
}

function usedText(promo:Promo){
    return promo.usageLimit ? `${promo.usedCount} / ${promo.usageLimit}` : `${promo.usedCount} used`;
}

export function AdminPromos(){
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {items , loading , error , removeStatus} = useSelector((state:RootState)=>state.promo);
    const [useEdit , setEdit] = useState<Promo | null>(null);
    const [useDelete , setDelete] = useState<Promo | null>(null);

    useEffect(()=>{
        dispatch(fetchPromos(auth.accessToken ?? ''));
    },[])

    // an old 'saved' must not close the edit , so the status is idle while the page is open
    useEffect(()=>{
        dispatch(resetRemoveStatus());
        return ()=>{
            dispatch(resetRemoveStatus());
        };
    },[])

    // the thunk shows the toast and loads the list again , a deleted code that was open in the form leaves it
    useEffect(()=>{
        if(removeStatus==='saved'){
            if(useEdit && !items.some((promo)=>promo._id===useEdit._id)){
                setEdit(null);
            }
            dispatch(resetRemoveStatus());
        }
    },[removeStatus])

    function handleRemove(promo:Promo){
        dispatch(removePromo({id:promo._id , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <AdminPageHeader crumb="Promo codes" title="Promo codes" subtitle="Discounts shoppers can apply at checkout."></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">promo codes could not load , try again later</p>}

            <section id="admin-promos" className="flex items-start gap-[24px] max-lg:flex-col mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                {/* key starts a fresh form for each promo , so its boxes show that promo */}
                <PromoForm key={useEdit?._id ?? 'new'} promo={useEdit} onCancel={()=>setEdit(null)}></PromoForm>

                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="card w-[60%] max-lg:w-[100%] min-w-0 overflow-hidden">
                    <div className="card-head"><h3 className="panel-title">All promo codes</h3><span className="tag">{items.length} total</span></div>

                    <div className="flex flex-col">
                        <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                            <span className="flex-1 min-w-0">Code</span>
                            <span className="w-[14%] max-sm:hidden">Used</span>
                            <span className="w-[18%] max-md:hidden">Brought in</span>
                            <span className="w-[16%] max-sm:w-[24%]">Status</span>
                            <span className="w-[18%] max-sm:w-[28%]">Actions</span>
                        </div>

                        {loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading promo codes</p>}
                        {!loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No promo codes yet</p>}

                        {items.map((promo)=>(
                            <div key={promo._id} className={`product-row ${useEdit?._id===promo._id ? 'bg-[var(--tint)]' : ''}`}>
                                <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                                    <p className="card-title truncate">{promo.code}</p>
                                    <p className="text-muted-sm">{discountText(promo)} , {promo.minOrder > 0 ? `min ${money(promo.minOrder)}` : 'no minimum'}</p>
                                    <p className="text-muted-sm">{datesText(promo)}</p>
                                    <p className="text-muted-sm hidden max-sm:block">{usedText(promo)}</p>
                                    <p className="text-muted-sm hidden max-md:block">{revenueText(promo)}</p>
                                </div>
                                <span className="label w-[14%] max-sm:hidden">{usedText(promo)}</span>
                                <div className="w-[18%] max-md:hidden flex flex-col gap-[2px]">
                                    <span className="label">{money(promo.revenue ?? 0)}</span>
                                    <span className="text-muted-sm">{promo.orders ?? 0} {(promo.orders ?? 0)===1 ? 'order' : 'orders'}{(promo.discountGiven ?? 0) > 0 ? ` , ${money(promo.discountGiven ?? 0)} off` : ''}</span>
                                </div>
                                <span className="w-[16%] max-sm:w-[24%]"><span className={promoStatus(promo).badge}>{promoStatus(promo).label}</span></span>
                                <div className="w-[18%] max-sm:w-[28%] flex justify-start gap-[4px]">
                                    <Button onClick={()=>setEdit(promo)} title="Edit" icon="fa-solid fa-pen" variant="btn-icon btn-icon-slim"></Button>
                                    <Button onClick={()=>setDelete(promo)} title="Delete" icon="fa-solid fa-trash" variant="btn-icon btn-icon-slim"></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {useDelete && <ConfirmModal icon="fa-trash" title="Delete promo code?" text={`${useDelete.code} will be removed. A code that was used can not be deleted , deactivate it instead.`} label="Delete" variant="btn-danger" action={()=>handleRemove(useDelete)} onClose={()=>setDelete(null)}></ConfirmModal>}
        </>
    )
}
