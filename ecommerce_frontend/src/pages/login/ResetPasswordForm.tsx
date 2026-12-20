import {useState , useEffect} from 'react'
import * as yup from 'yup'
import {useDispatch , useSelector} from 'react-redux'
import {Link , useNavigate , useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {resetPassword , EXPIRED_LINK} from '../../store/asyncThunk/authThunk.ts'
import {resetResetStatus} from '../../store/slice/account/accountSlice.ts'
import {resetPasswordSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {ResetPasswordValues , ResetPasswordErrors , ResetPasswordField , ResetPasswordFormProps} from '../../interfaces/types.ts'

export function ResetPasswordForm({token} : ResetPasswordFormProps){
    const [errors , setErrors] = useState<ResetPasswordErrors>({});
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {resetStatus , error} = useSelector((state:RootState)=>state.account);
    const isExpired = token==='' || (resetStatus==='failed' && error===EXPIRED_LINK);
    // an admin's email link carries for=admin , so they go back to the admin sign in
    const [searchParams] = useSearchParams();
    const isAdmin = searchParams.get('for')==='admin';

    // an old 'saved' must not send the user on , so the status is idle while the page is shown
    useEffect(()=>{
        dispatch(resetResetStatus());
        return ()=>{
            dispatch(resetResetStatus());
        };
    },[])

    // the thunk shows the toast , the shopper logs in with the new password
    useEffect(()=>{
        if(resetStatus==='saved'){
            dispatch(resetResetStatus());
            navigate(isAdmin ? '/admin/login' : '/login');
        }
    },[resetStatus])

    function clearError(field:ResetPasswordField){
        setErrors(prev => ({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values:ResetPasswordValues = await resetPasswordSchema.validate(data , {abortEarly:false});
            setErrors({});
            dispatch(resetPassword({token:token , newPassword:values.newPassword , confirmPassword:values.confirmPassword}));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            throw err;
        }
    }

    if(isExpired){
        return(
            <div className="flex flex-col items-center gap-[24px] max-md:gap-[20px] max-sm:gap-[16px] mt-[30px] max-sm:mt-[20px] bg-[#ffffff] rounded-[24px] p-[30px] text-center max-sm:p-[20px]">
                <div className="flex items-center justify-center w-[64px] rounded-full bg-[var(--tint)] aspect-square">
                    <i className="fa-regular fa-clock text-[24px] text-[color:var(--ink)]"></i>
                </div>
                <div className="flex flex-col gap-[12px] max-sm:gap-[8px]">
                    <h2 className="serif-title">This link is no longer active</h2>
                    <p className="text-muted-sm">This link has ended. Request a new one , a reset link works for 15 minutes and only once.</p>
                </div>
                <Link to={isAdmin ? '/forgot-password?for=admin' : '/forgot-password'} className="btn">Get a new link</Link>
            </div>
        )
    }

    return(
        <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col gap-[24px] max-md:gap-[20px] max-sm:gap-[16px] mt-[30px] max-sm:mt-[20px] bg-[#ffffff] rounded-[24px] p-[30px] max-sm:p-[20px]">
            <div className="flex flex-col gap-[12px] max-sm:gap-[8px]">
                <h2 className="serif-title">Choose a new password</h2>
                <p className="text-muted-sm">Use at least 8 characters with a letter and a number</p>
            </div>
            <PasswordInput label="New password" name="newPassword" isRequired={true} error={errors.newPassword} onChange={()=>clearError('newPassword')}></PasswordInput>
            <PasswordInput label="Confirm new password" name="confirmPassword" isRequired={true} error={errors.confirmPassword} onChange={()=>clearError('confirmPassword')}></PasswordInput>
            <Button type="submit" label="Change password" isDisabled={resetStatus==='saving'}></Button>
            <Link to={isAdmin ? '/admin/login' : '/login'} className="label-link text-center">Back to login</Link>
        </form>
    )
}
