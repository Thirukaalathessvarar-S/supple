import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {setReturnStatus} from '../../store/asyncThunk/returnRequestThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {ReturnActionModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {Checkbox} from '../button/Checkbox.tsx'

// the items arrived , the admin decides if they can be sold again , damaged ones start unticked
export function ReturnReceivedModal({request , onClose} : ReturnActionModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const savingId = useSelector((state:RootState)=>state.returnRequest.savingId);
    const [isRestock , setRestock] = useState<boolean>(request.reason!=='damaged');

    async function handleReceived(){
        try{
            await dispatch(setReturnStatus({id:request._id , body:{status:'received' , restock:isRestock} , token:auth.accessToken ?? ''})).unwrap();
            onClose();
        }
        catch{
            // the thunk already showed the reason
        }
    }

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <form onSubmit={(event)=>{event.preventDefault();handleReceived()}} className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-box-open fa-fw"></i></span>
                        <h3>Items received?</h3>
                        <p className="text-muted-sm">{request.items.map((item)=>`${item.title} × ${item.quantity}`).join(' , ')}</p>
                        <div className="w-[100%] flex flex-col items-start gap-[6px] p-[16px] rounded-[12px] bg-[var(--bg-soft)] text-left">
                            <Checkbox label="Put the items back in stock" checked={isRestock} onChange={()=>setRestock((prev)=>!prev)}></Checkbox>
                            <p className="text-muted-sm">{request.reason==='damaged' ? 'Leave this off for damaged items so they are not sold again.' : 'Tick this when the items are unopened and fine to sell again. Back in stock alerts are sent.'}</p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" label="Mark received" isDisabled={savingId===request._id} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
