import {useLocation , useNavigate} from 'react-router'
import {LoginForm} from './LoginForm.tsx'
import {RegisterForm} from './RegisterForm.tsx'
import {ChoiceInput} from '../../components/button/ChoiceInput.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'

export function Login(){
    usePageTitle('Sign in or create an account');
    const location = useLocation();
    const navigate = useNavigate();
    const from = location.state?.from ?? '/';      // checkout sends its own path , so the user goes back there
    // /signup opens the sign up tab , so a link or a shared address can go straight to it
    const isSignup = location.pathname==='/signup';

    // the tab changes the address , the page the user came from travels along
    function setTab(path:string){
        navigate(path , {replace:true , state:location.state});
    }

    return(
        <>
        <section id="login" className="bg-[#F5F6FA] pb-[120px] pt-[40px] max-lg:pb-[90px] max-sm:pb-[60px]">
            <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="w-[40%] max-lg:w-[70%] max-md:w-[90%] mx-auto flex flex-col justify-center">
                <div className="flex items-center justify-center gap-[5px] p-[5px] bg-[var(--tint)] rounded-[12px] w-fit mx-auto">
                    <label className="cursor-pointer">
                        <ChoiceInput onChange={()=>setTab('/login')} type="radio" name="authenticate" value="login" checked={!isSignup} className="peer sr-only"></ChoiceInput>
                        <span className="block px-[24px] py-[10px] rounded-[8px] font-bold text-[15px] text-[var(--muted)] peer-checked:bg-[var(--surface)] peer-checked:text-[var(--ink)]">Login</span>
                    </label>
                    <label className="cursor-pointer">
                        <ChoiceInput type="radio" onChange={()=>setTab('/signup')} name="authenticate" value="signup" checked={isSignup} className="peer sr-only"></ChoiceInput>
                        <span className="block px-[24px] py-[10px] rounded-[8px] font-bold text-[15px] text-[var(--muted)] peer-checked:bg-[var(--surface)] peer-checked:text-[var(--ink)]">Sign up</span>
                    </label>
                </div>

                {isSignup ? <RegisterForm from={from}></RegisterForm> : <LoginForm from={from}></LoginForm>}
            </div>
        </section>
        </>
    )
}
