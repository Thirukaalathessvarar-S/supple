import {useState , useEffect , useRef} from 'react'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {RUPEES_PER_POINT} from '../../constants/rewardPoints.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import * as yup from 'yup'
import {useDispatch , useSelector} from 'react-redux'
import {useNavigate , Link} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {registerUser} from '../../store/asyncThunk/authThunk.ts'
import {resetRegisterStatus} from '../../store/slice/account/accountSlice.ts'
import {registerSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Input} from '../../components/common/Input.tsx'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'
import type {RegisterValues , LoginErrors , AuthFormProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'

export function RegisterForm({from} : AuthFormProps){
    const [errors , setErrors] = useState<LoginErrors>({});
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const formRef = useRef<HTMLFormElement | null>(null);
    const registerStatus = useSelector((state:RootState)=>state.account.registerStatus);
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);
    // why join , the delivery amount is the one the admin sets
    const benefits = [
        {icon:'fa-coins' , text:`Earn 1 point for every ₹100 spent, each worth ₹${RUPEES_PER_POINT} off a later order`},
        {icon:'fa-truck-fast' , text:freeFrom===null ? '' : `Free delivery on orders of ₹ ${wholeRupees(freeFrom)} or more`},
        {icon:'fa-box' , text:'Track every order and return in one place'},
    ].filter((item)=>item.text!=='');

    useEffect(()=>{
        dispatch(fetchSetting());
    },[])

    // an old 'saved' must not send the user on , so the status is idle while the form is shown
    useEffect(()=>{
        dispatch(resetRegisterStatus());
        return ()=>{
            dispatch(resetRegisterStatus());
        };
    },[])

    // the thunk shows the toast , the form empties and goes back to where the user came from
    useEffect(()=>{
        if(registerStatus==='saved'){
            formRef.current?.reset();
            dispatch(resetRegisterStatus());
            navigate(from);
        }
    },[registerStatus])

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values:RegisterValues = await registerSchema.validate(data , {abortEarly:false});
            setErrors({});
            dispatch(registerUser({name:values.username , email:values.email , password:values.password}));
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                setErrors(collectErrors(err));
            }
        }
    }

    return(
        <form ref={formRef} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px] mt-[30px] bg-[#ffffff] rounded-[24px] p-[30px] max-sm:p-[20px]">
            <div>
                <h2 className="serif-title">Create your account</h2>
                <p className="text-muted-sm">It takes a minute. Here is what you get</p>
            </div>
            <div className="flex flex-col gap-[10px] py-[14px] px-[16px] rounded-[16px] bg-[var(--bg-soft)]">
                {benefits.map((item)=>(
                    <p key={item.icon} className="flex items-center gap-[10px] text-muted-sm"><i className={`fa-solid ${item.icon} fa-fw text-[color:var(--ink)]`}></i>{item.text}</p>
                ))}
            </div>
            <Input label="Full name" name="username" placeholder="priya sharma" autoComplete="name" isRequired={true} error={errors.username} note={<p className="text-muted-sm mt-[6px]">We put this name on your deliveries</p>}></Input>
            <Input label="Email" name="email" placeholder="you@example.com" autoComplete="email" isRequired={true} error={errors.email}></Input>
            <PasswordInput label="Password" name="password" autoComplete="new-password" isRequired={true} error={errors.password} note={<p className="text-muted-sm mt-[6px]">At least 8 characters with a letter and a number</p>}></PasswordInput>
            <Button type="submit" label="Create account"></Button>
            <p className="small-text muted-soft text-center">By signing up you agree to the <Link to="/help/terms" target="_blank" className="link">Terms</Link> and <Link to="/help/privacy" target="_blank" className="link">Privacy Policy</Link>.</p>
        </form>
    )
}
