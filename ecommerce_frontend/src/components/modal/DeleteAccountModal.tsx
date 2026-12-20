import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {deleteAccount} from '../../store/asyncThunk/authThunk.ts'
import {resetDeleteStatus , clearDeleteError} from '../../store/slice/account/accountSlice.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {deleteAccountSchema} from '../../validation/accountSchema.ts'
import type {DeleteAccountModalProps} from '../../interfaces/types.ts'
import {PasswordInput} from '../common/PasswordInput.tsx'
import {Button} from '../common/Button.tsx'

export function DeleteAccountModal({onClose , onDeleted} : DeleteAccountModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const [passwordError , setPasswordError] = useState<string>('');
    const {deleteStatus , deleteError} = useSelector((state:RootState)=>state.account);
    const isSaving = deleteStatus==='saving' || deleteStatus==='saved';

    useEffect(()=>{
        if(!dialogRef.current?.open){
            dialogRef.current?.showModal();
        }
    },[])

    // an old 'saved' must not sign out again , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetDeleteStatus());
        return ()=>{
            dispatch(resetDeleteStatus());
        };
    },[])

    useEffect(()=>{
        if(deleteStatus==='saved'){
            onDeleted();
        }
    },[deleteStatus])

    async function handleDelete(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const password = await deleteAccountSchema.validate(form.get('password'));
            setPasswordError('');
            dispatch(deleteAccount({body:{password} , token:auth.accessToken ?? ''}));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setPasswordError(err.message);
            }
        }
    }

    return(
        <>
            <dialog ref={dialogRef} onCancel={onClose} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[480px] p-[0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
                <form onSubmit={(event)=>{event.preventDefault();handleDelete(event.currentTarget)}} noValidate className="flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3>Delete Account</h3>
                            <p className="text-muted-sm">This cannot be undone</p>
                        </div>
                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                    </div>

                    <div className="flex flex-col gap-[16px] p-[24px] max-sm:p-[16px]">
                        <p className="text-muted-sm">Your profile, addresses, cart, wishlist, points and notifications are removed. Past orders are kept without your account for the store's tax records.</p>
                        <PasswordInput label="Password" name="password" autoComplete="current-password" isRequired={true} error={passwordError || deleteError} onChange={()=>{setPasswordError('');dispatch(clearDeleteError())}}></PasswordInput>
                    </div>

                    <div className="flex flex-wrap justify-end gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-t-[1px] border-[var(--line)]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Deleting...' : 'Delete account'} variant="btn btn-danger" className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </dialog>
        </>
    )
}
