import { Logo } from "../../components/common/Logo"
import banner from '../../assets/images/new-banner.png'
import {useState , useEffect , useRef} from 'react'
import * as yup from 'yup'
import type {AdminLoginErrors} from '../../interfaces/types.ts'
import {useSelector , useDispatch} from 'react-redux'
import {Link , Navigate , useNavigate} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {loginAdmin} from '../../store/asyncThunk/authThunk.ts'
import {resetAdminLoginStatus} from '../../store/slice/account/accountSlice.ts'
import {adminLoginSchema} from '../../validation/authSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'

export function AdminLogin(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const [errors , setErrors] = useState<AdminLoginErrors>({});
    const adminLoginStatus = useSelector((state:RootState)=>state.account.adminLoginStatus);
    const formRef = useRef<HTMLFormElement | null>(null);

    // an old 'saved' must not send the admin on , so the status is idle while the form is shown
    useEffect(()=>{
        dispatch(resetAdminLoginStatus());
        return ()=>{
            dispatch(resetAdminLoginStatus());
        };
    },[])

    // the thunk shows the toast , the thunk passes the backend's message , 'Admins only' when the account is not an admin
    useEffect(()=>{
        if(adminLoginStatus==='saved'){
            formRef.current?.reset();
            dispatch(resetAdminLoginStatus());
            navigate('/admin/dashboard');
        }
    },[adminLoginStatus])

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        try{
            const values = await adminLoginSchema.validate(data , {abortEarly:false});
            setErrors({});
            dispatch(loginAdmin({email:values.email , password:values.password}));
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                setErrors(collectErrors(err));
            }
        }
    }

    // already signed in as admin , skip the form
    if(auth.isAdmin){
        return <Navigate to='/admin/dashboard'></Navigate>
    }


    return(
        <>
            <section id="admin-login" className="w-full flex max-lg:flex-col">
                {/* image */}
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} id="image-block" className="w-[50%] bg-black px-[48px] pt-[48px] flex flex-col gap-[50px] overflow-hidden max-lg:w-[100%] max-lg:gap-[10px] max-sm:gap-[30px] max-sm:pt-[28px] max-sm:px-[28px]">
                    <Logo color="white-text" isAdmin={true}></Logo>       

                    <div className="flex flex-col max-lg:flex-row max-lg:gap-[30px] max-lg:items-center max-sm:flex-col max-sm:gap-[0px]">
                        <div className="w-[75%] max-lg:w-[48%] max-sm:w-[100%]">
                            <h1 className="mb-[16px] white-text">Run your store from one place.</h1>
                            <p className="text-muted-sm muted-soft max-sm:w-[80%]">Manage your products, categories, orders and stock.</p>
                        </div>

                        <img src={banner} alt="banner" className="w-[100%] max-lg:w-[48%]"></img>
                    </div>
                </div>

                {/* form */}
                <div className="w-[50%] flex justify-center items-center py-[48px] px-[48px] max-sm:pt-[28px] max-sm:px-[28px] max-lg:w-[100%]">
                    <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="w-[70%] max-lg:w-[85%] max-sm:w-[100%] max-w-[400px] flex flex-col">
                        <h2 className="serif-title mb-[8px]">Sign in</h2>
                        <p className="text-muted-sm mb-[24px] max-lg:mb-[16px]">Enter your admin credentials to continue.</p>

                        <form ref={formRef} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col gap-[20px] max-lg:gap-[10px]">
                            <Input label="Email" name="email" type="email" placeholder="admin@supple.com" isRequired={true} error={errors.email} onChange={()=>setErrors(prev => ({ ...prev, email: '' }))}></Input>

                            <PasswordInput label="Password" labelEnd={<Link to="/forgot-password?for=admin" className="label-link">Forgot password?</Link>} name="password" placeholder="enter your password" isRequired={true} error={errors.password} onChange={()=>setErrors(prev => ({ ...prev, password: '' }))}></PasswordInput>

                            <Button type="submit" label="Sign in" variant="btn btn-lg btn-block" className="mt-[4px]"></Button>
                        </form>

                        <p className="text-muted-sm text-center mt-[16px]">Restricted area · admin accounts only</p>
                    </div>
                </div>
            </section>
        </>
    )
}