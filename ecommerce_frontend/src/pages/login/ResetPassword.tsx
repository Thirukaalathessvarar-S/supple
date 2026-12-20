import {useSearchParams} from 'react-router'
import {ResetPasswordForm} from './ResetPasswordForm.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'

export function ResetPassword(){
    usePageTitle('Reset password');
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') ?? '';

    return(
        <>
        <section id="reset-password" className="bg-[#F5F6FA] pb-[120px] pt-[40px] max-lg:pb-[90px] max-sm:pb-[60px]">
            <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="w-[40%] max-lg:w-[70%] max-md:w-[90%] mx-auto flex flex-col justify-center">
                <ResetPasswordForm token={token}></ResetPasswordForm>
            </div>
        </section>
        </>
    )
}
