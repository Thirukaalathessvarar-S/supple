import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {changeUsername} from '../../store/asyncThunk/authThunk.ts'
import {resetUsernameStatus} from '../../store/slice/account/accountSlice.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {usernameSchema} from '../../validation/accountSchema.ts'
import type {AccountModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'

export function EditUsernameModal({onClose} : AccountModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const [usernameError , setUsernameError] = useState<string>('');
    const usernameStatus = useSelector((state:RootState)=>state.account.usernameStatus);
    const isSaving = usernameStatus==='saving' || usernameStatus==='saved';

    useEffect(()=>{
        if(!dialogRef.current?.open){
            dialogRef.current?.showModal();
        }
    },[])

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetUsernameStatus());
        return ()=>{
            dispatch(resetUsernameStatus());
        };
    },[])

    // the thunk shows the toast , the modal only closes on a save
    useEffect(()=>{
        if(usernameStatus==='saved'){
            onClose();
            dispatch(resetUsernameStatus());
        }
    },[usernameStatus])

    async function handleSave(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const name = await usernameSchema.validate(form.get('username'));
            setUsernameError('');
            if(name===auth.username){
                onClose();      // nothing changed , so no request
                return;
            }
            dispatch(changeUsername({name , token:auth.accessToken ?? ''}));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setUsernameError(err.message);
            }
        }
    }

    return(
        <>
            <dialog ref={dialogRef} onCancel={onClose} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[480px] p-[0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
                <form onSubmit={(event)=>{event.preventDefault();handleSave(event.currentTarget)}} noValidate className="flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px] min-w-0">
                            <h3>Edit Name</h3>
                            <p className="text-muted-sm">This name shows on your account and your deliveries</p>
                        </div>
                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                    </div>

                    <div className="p-[24px] max-sm:p-[16px]">
                        <Input label="Name" name="username" placeholder="ravi kumar" defaultValue={auth.username} isRequired={true} error={usernameError} onChange={()=>setUsernameError('')}></Input>
                    </div>

                    <div className="flex flex-wrap justify-end gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-t-[1px] border-[var(--line)]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </dialog>
        </>
    )
}
