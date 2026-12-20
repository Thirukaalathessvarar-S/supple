import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {setOrderStatus} from '../../store/asyncThunk/adminOrderThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {CancelOrderModalProps , CancelReason} from '../../interfaces/types.ts'
import {cancelReasons} from '../../constants/cancelReasons.ts'
import {Select} from '../common/Select.tsx'
import {Button} from '../common/Button.tsx'
import {orderLabel} from '../../utils/orderLabel.ts'

// a store cancel always says why , the shopper reads it on their order page and in the notification
export function CancelOrderModal({order , onClose} : CancelOrderModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const savingId = useSelector((state:RootState)=>state.adminOrder.savingId);
    const [useReason , setReason] = useState<string>('out_of_stock');

    async function handleCancel(){
        try{
            await dispatch(setOrderStatus({id:order._id , status:'cancelled' , cancelReason:useReason as CancelReason , token:auth.accessToken ?? ''})).unwrap();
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
                    <form onSubmit={(event)=>{event.preventDefault();handleCancel()}} noValidate className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-ban fa-fw"></i></span>
                        <h3>Cancel order?</h3>
                        <p className="text-muted-sm">Order #{orderLabel(order)} will be cancelled and its stock goes back. {order.user?.name ?? 'The shopper'} reads the reason on their order page. This cannot be undone.</p>
                        <div className="w-[100%] text-left">
                            <label htmlFor="cancelReason" className="block label">Reason for the shopper <span className="red-text">*</span></label>
                            <div className="mt-[8px]">
                                <Select name="cancelReason" value={useReason} onChange={(value)=>setReason(value)} options={cancelReasons}></Select>
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Keep order" variant="btn-outline"></Button>
                            <Button type="submit" label="Yes, cancel order" isDisabled={savingId===order._id} variant="btn btn-danger" className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
