import {useState , useEffect , useRef} from 'react'
import * as yup from 'yup'
import {useDispatch , useSelector} from 'react-redux'
import {useNavigate} from 'react-router'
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
                <h2 className="serif-title">Welcome</h2>
                <p className="text-muted-sm">Register to order</p>
            </div>
            <Input label="Create Username" name="username" placeholder="name123" isRequired={true} error={errors.username}></Input>
            <Input label="Email" name="email" placeholder="you@example.com" isRequired={true} error={errors.email}></Input>
            <PasswordInput label="Create Password" name="password" isRequired={true} error={errors.password}></PasswordInput>
            <Button type="submit" label="Register"></Button>
        </form>
    )
}
