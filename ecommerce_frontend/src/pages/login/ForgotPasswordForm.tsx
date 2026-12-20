import {useState , useEffect} from 'react'
import * as yup from 'yup'
import {useDispatch , useSelector} from 'react-redux'
import {Link , useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {sendResetLink} from '../../store/asyncThunk/authThunk.ts'
import {resetForgotStatus} from '../../store/slice/account/accountSlice.ts'
import {forgotPasswordSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {ForgotPasswordValues , ForgotPasswordErrors} from '../../interfaces/types.ts'

export function ForgotPasswordForm(){
    const [errors , setErrors] = useState<ForgotPasswordErrors>({});
    const [sentTo , setSentTo] = useState<string>('');
    const dispatch = useDispatch<AppDispatch>();
    const forgotStatus = useSelector((state:RootState)=>state.account.forgotStatus);
    // the admin sign in opens this page with ?for=admin , its link and the way back go to the admin side
    const [searchParams] = useSearchParams();
    const isAdmin = searchParams.get('for')==='admin';
    const loginPath = isAdmin ? '/admin/login' : '/login';

    // an old 'saved' must not show the sent message when the page opens again
    useEffect(()=>{
        dispatch(resetForgotStatus());
        return ()=>{
            dispatch(resetForgotStatus());
        };
    },[])

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values:ForgotPasswordValues = await forgotPasswordSchema.validate(data , {abortEarly:false});
            setErrors({});
            setSentTo(values.email);
            dispatch(sendResetLink({email:values.email , isAdmin}));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            throw err;
        }
    }

    if(forgotStatus==='saved'){
        return(
            <div className="flex flex-col items-center gap-[24px] max-md:gap-[20px] max-sm:gap-[16px] mt-[30px] max-sm:mt-[20px] bg-[#ffffff] rounded-[24px] p-[30px] text-center max-sm:p-[20px]">
                <div className="flex items-center justify-center w-[64px] rounded-full bg-[var(--tint)] aspect-square">
                    <i className="fa-regular fa-envelope text-[24px] text-[color:var(--ink)]"></i>
                </div>
                <div className="flex flex-col gap-[12px] max-sm:gap-[8px]">
                    <h2 className="serif-title">Check your email</h2>
                    <p className="text-muted-sm wrap-anywhere">If an account exists for {sentTo} , we have sent a link to reset the password. It works for 15 minutes.</p>
                </div>
                <Link to={loginPath} className="btn-outline">Back to login</Link>
            </div>
        )
    }

    return(
        <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col gap-[24px] max-md:gap-[20px] max-sm:gap-[16px] mt-[30px] max-sm:mt-[20px] bg-[#ffffff] rounded-[24px] p-[30px] max-sm:p-[20px]">
            <div className="flex flex-col gap-[12px] max-sm:gap-[8px]">
                <h2 className="serif-title">Forgot password?</h2>
                <p className="text-muted-sm">Enter your email and we will send you a link to choose a new password</p>
            </div>
            <Input label="Email" name="email" placeholder="you@example.com" isRequired={true} error={errors.email} onChange={()=>setErrors({})}></Input>
            <Button type="submit" label="Send reset link" isDisabled={forgotStatus==='saving'}></Button>
            <Link to={loginPath} className="label-link text-center">Back to login</Link>
        </form>
    )
}
