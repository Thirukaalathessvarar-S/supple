import {useState , useEffect , useRef} from 'react'
import * as yup from 'yup'
import {useDispatch , useSelector} from 'react-redux'
import {Link , useNavigate} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {loginUser} from '../../store/asyncThunk/authThunk.ts'
import {resetLoginStatus} from '../../store/slice/account/accountSlice.ts'
import {loginSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Input} from '../../components/common/Input.tsx'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'
import type {LoginValues , LoginErrors , AuthFormProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {loginReasons , defaultLoginReason} from '../../constants/loginReasons.ts'

export function LoginForm({from} : AuthFormProps){
    const [errors , setErrors] = useState<LoginErrors>({});
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const formRef = useRef<HTMLFormElement | null>(null);
    const loginStatus = useSelector((state:RootState)=>state.account.loginStatus);
    // the first match wins , so the wishlist and notification tabs come before the account page
    const reason = loginReasons.find((item)=>from.startsWith(item.path))?.text ?? defaultLoginReason;

    // an old 'saved' must not send the user on , so the status is idle while the form is shown
    useEffect(()=>{
        dispatch(resetLoginStatus());
        return ()=>{
            dispatch(resetLoginStatus());
        };
    },[])

    // the thunk shows the toast , the form empties and goes back to where the user came from
    useEffect(()=>{
        if(loginStatus==='saved'){
            formRef.current?.reset();
            dispatch(resetLoginStatus());
            navigate(from);
        }
    },[loginStatus])

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values:LoginValues = await loginSchema.validate(data , {abortEarly:false});
            setErrors({});
            dispatch(loginUser({email:values.email , password:values.password}));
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
                <h2 className="serif-title">Welcome back</h2>
                <p className="text-muted-sm">{reason}</p>
            </div>
            <Input label="Email" name="email" placeholder="you@example.com" isRequired={true} error={errors.email}></Input>
            <PasswordInput label="Password" labelEnd={<Link to="/forgot-password" className="label-link">Forgot password?</Link>} name="password" isRequired={true} error={errors.password}></PasswordInput>
            <Button type="submit" label="Login"></Button>
            <p className="text-muted-sm text-center">New to Supple? <Link to="/signup" state={{from}} className="label-link">Create an account</Link></p>
        </form>
    )
}
