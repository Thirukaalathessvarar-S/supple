import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {setReturnStatus} from '../../store/asyncThunk/returnRequestThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {ReturnActionModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {DateInput} from '../common/DateInput.tsx'

// today in india time , yyyy-mm-dd , a pickup can not be before it
function todayText(){
    return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0 , 10);
}

// approving tells the shopper what happens next : a courier pickup on a day , or the store's address to send the items to
export function ReturnApproveModal({request , onClose} : ReturnActionModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const savingId = useSelector((state:RootState)=>state.returnRequest.savingId);
    const [usePickup , setPickup] = useState<string>('');
    const [pickupError , setPickupError] = useState<string>('');

    async function handleApprove(){
        if(usePickup!=='' && usePickup < todayText()){
            setPickupError('Pickup date can not be in the past');
            return;
        }
        try{
            await dispatch(setReturnStatus({id:request._id , body:{status:'approved' , pickupDate:usePickup} , token:auth.accessToken ?? ''})).unwrap();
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
                    <form onSubmit={(event)=>{event.preventDefault();handleApprove()}} noValidate className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-check fa-fw"></i></span>
                        <h3>Approve return?</h3>
                        <p className="text-muted-sm">Nothing is refunded yet. {request.user?.name ?? 'The shopper'} sees the pickup day , or the store address from Settings when there is no pickup.</p>
                        <div className="w-[60%] max-sm:w-[100%] text-left">
                            <DateInput label="Courier pickup date" name="pickupDate" value={usePickup} icon="fa-calendar" error={pickupError} onChange={(value)=>{setPickup(value);setPickupError('')}}></DateInput>
                        </div>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" label="Approve" isDisabled={savingId===request._id} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
