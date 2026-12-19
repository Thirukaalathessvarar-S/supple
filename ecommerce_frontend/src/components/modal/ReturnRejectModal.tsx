import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {setReturnStatus} from '../../store/asyncThunk/returnRequestThunk.ts'
import {returnRejectSchema} from '../../validation/returnRejectSchema.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {ReturnActionModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'

// a rejection always tells the shopper why , the note shows on their order page
export function ReturnRejectModal({request , onClose} : ReturnActionModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const savingId = useSelector((state:RootState)=>state.returnRequest.savingId);
    const [noteError , setNoteError] = useState<string>('');

    async function handleReject(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        let adminNote = '';
        try{
            adminNote = await returnRejectSchema.validate(form.get('adminNote'));
            setNoteError('');
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setNoteError(err.message);
                return;
            }
            throw err;
        }
        try{
            await dispatch(setReturnStatus({id:request._id , body:{status:'rejected' , adminNote} , token:auth.accessToken ?? ''})).unwrap();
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
                    <form onSubmit={(event)=>{event.preventDefault();handleReject(event.currentTarget)}} noValidate className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-xmark fa-fw"></i></span>
                        <h3>Reject return?</h3>
                        <p className="text-muted-sm">{request.user?.name ?? 'The shopper'} reads this reason on their order page.</p>
                        <div className="w-[100%] text-left">
                            <Input label="Reason for the shopper" labelVariant="label" isRequired={true} isTextarea={true} rows={3} name="adminNote" maxLength={300} placeholder="explain why this return can not be accepted" error={noteError} onChange={()=>setNoteError('')}></Input>
                        </div>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" label="Reject return" isDisabled={savingId===request._id} variant="btn btn-danger" className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
