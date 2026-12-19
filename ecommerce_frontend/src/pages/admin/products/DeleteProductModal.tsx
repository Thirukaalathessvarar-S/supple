import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../../hooks/UseScrollLock.ts'
import {removeProduct} from '../../../store/asyncThunk/adminProductThunk.ts'
import {resetRemoveStatus} from '../../../store/slice/adminProductPage/adminProductPageSlice.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {DeleteProductModalProps} from '../../../interfaces/types.ts'
import {Button} from '../../../components/common/Button.tsx'

export function DeleteProductModal({product , onClose , onDeleted} : DeleteProductModalProps){
    useScrollLock();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const isDeleting = useSelector((state:RootState)=>state.adminProductPage.savingId===product._id);
    const removeStatus = useSelector((state:RootState)=>state.adminProductPage.removeStatus);

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetRemoveStatus());
        return ()=>{
            dispatch(resetRemoveStatus());
        };
    },[])

    // the thunk shows the toast , the page loads the same page again
    useEffect(()=>{
        if(removeStatus==='saved'){
            onDeleted();
            onClose();
            dispatch(resetRemoveStatus());
        }
    },[removeStatus])

    function handleDelete(){
        dispatch(removeProduct({id:product._id , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <div className="modal-overlay">
                <form onSubmit={(event)=>{event.preventDefault();handleDelete()}} className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                    <span className="icon-box bg-[var(--accent-coral-tint)] text-[var(--accent-coral)]"><i className="fa-solid fa-trash"></i></span>
                    <h3 className="panel-title">Delete product?</h3>
                    <p className="text-muted-sm"><span className="label">{product.title}</span> and all its reviews will be removed. This cannot be undone.</p>
                    <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isDeleting} label={isDeleting ? 'Deleting...' : 'Delete'} variant="btn btn-danger" className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </div>
        </>
    )
}
