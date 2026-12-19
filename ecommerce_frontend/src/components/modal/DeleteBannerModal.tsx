import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {removeBanner} from '../../store/asyncThunk/bannerThunk.ts'
import {resetRemoveStatus} from '../../store/slice/banner/bannerSlice.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {DeleteBannerModalProps} from '../../interfaces/types.ts'
import {bannerHeadline} from '../../utils/banner.ts'
import {Button} from '../common/Button.tsx'

export function DeleteBannerModal({banner , onClose} : DeleteBannerModalProps){
    useScrollLock();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const isDeleting = useSelector((state:RootState)=>state.banner.savingId===banner._id);
    const removeStatus = useSelector((state:RootState)=>state.banner.removeStatus);

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetRemoveStatus());
        return ()=>{
            dispatch(resetRemoveStatus());
        };
    },[])

    // the thunk shows the toast and loads the list again , the modal only closes on a delete
    useEffect(()=>{
        if(removeStatus==='saved'){
            onClose();
            dispatch(resetRemoveStatus());
        }
    },[removeStatus])

    function handleDelete(){
        dispatch(removeBanner({id:banner._id , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <div className="modal-overlay">
                <form onSubmit={(event)=>{event.preventDefault();handleDelete()}} className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                    <span className="icon-box bg-[var(--accent-coral-tint)] text-[var(--accent-coral)]"><i className="fa-solid fa-trash"></i></span>
                    <h3 className="panel-title">Delete banner?</h3>
                    <p className="text-muted-sm"><span className="label">{bannerHeadline(banner)}</span> will be removed. This cannot be undone.</p>
                    <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isDeleting} label={isDeleting ? 'Deleting...' : 'Delete'} variant="btn btn-danger" className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </div>
        </>
    )
}
