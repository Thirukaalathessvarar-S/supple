import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {changePassword} from '../../store/asyncThunk/authThunk.ts'
import {resetPasswordStatus , clearPasswordError , clearCurrentPasswordError} from '../../store/slice/account/accountSlice.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {passwordSchema} from '../../validation/accountSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {PasswordInput} from '../common/PasswordInput.tsx'
import type {AccountModalProps , PasswordErrors , PasswordField} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

export function EditPasswordModal({onClose} : AccountModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const [errors , setErrors] = useState<PasswordErrors>({});
    const {passwordStatus , passwordError , currentPasswordError} = useSelector((state:RootState)=>state.account);
    const isSaving = passwordStatus==='saving' || passwordStatus==='saved';
    // the same password message comes from the server , it shows under the new password box
    const newPasswordError = errors.newPassword || passwordError;
    const currentError = errors.currentPassword || currentPasswordError;

    useEffect(()=>{
        if(!dialogRef.current?.open){
            dialogRef.current?.showModal();
        }
    },[])

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetPasswordStatus());
        return ()=>{
            dispatch(resetPasswordStatus());
        };
    },[])

    // the thunk shows the toast , the modal only closes on a save
    useEffect(()=>{
        if(passwordStatus==='saved'){
            onClose();
            dispatch(resetPasswordStatus());
        }
    },[passwordStatus])

    function clearError(field:PasswordField){
        setErrors(prev => ({ ...prev, [field]: '' }));
        if(field==='newPassword'){
            dispatch(clearPasswordError());
        }
        if(field==='currentPassword'){
            dispatch(clearCurrentPasswordError());
        }
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        try{
            const values = await passwordSchema.validate(data , {abortEarly:false});
            setErrors({});
            // the old refresh token is revoked , the slice keeps the new pair
            dispatch(changePassword({body:{currentPassword:values.currentPassword , newPassword:values.newPassword , confirmPassword:values.confirmPassword} , token:auth.accessToken ?? ''}));
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                setErrors(collectErrors(err));
            }
        }
    }

    return(
        <>
            <dialog ref={dialogRef} onCancel={onClose} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[480px] p-[0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
                <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px] min-w-0">
                            <h3>Change Password</h3>
                            <p className="text-muted-sm">Other devices will be logged out and we will email you about the change</p>
                        </div>
                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                    </div>

                    <div className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                        <PasswordInput label="Current password" name="currentPassword" autoComplete="current-password" isRequired={true} error={currentError} onChange={()=>clearError('currentPassword')}></PasswordInput>
                        <PasswordInput label="New password" name="newPassword" autoComplete="new-password" isRequired={true} error={newPasswordError} note={<p className="text-muted-sm mt-[6px]">At least 8 characters with a letter and a number</p>} onChange={()=>clearError('newPassword')}></PasswordInput>
                        <PasswordInput label="Confirm new password" name="confirmPassword" autoComplete="new-password" isRequired={true} error={errors.confirmPassword} onChange={()=>clearError('confirmPassword')}></PasswordInput>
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
