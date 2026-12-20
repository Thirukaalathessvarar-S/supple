import {Link , useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import gPay from '../../assets/vector/g-pay.svg'
import visa from '../../assets/vector/visa.svg'
import mastercard from '../../assets/vector/mastercard.svg'
import {Logo} from '../common/Logo.tsx'
import {footerGroups} from '../../constants/footerLinks.ts'

// only what checkout takes : upi apps , visa and mastercard cards , cash is not a logo
const paymentMethods = [
    {src:gPay , alt:'Google Pay and other UPI apps'},
    {src:visa , alt:'Visa'},
    {src:mastercard , alt:'Mastercard'}
]

export function Footer(){
    const isSignedIn = useSelector((state:RootState)=>state.auth.username!=='');
    const {pathname} = useLocation();

    // checkout keeps the shopper on the way to paying , so no footer links there
    if(pathname==='/checkout'){
        return null;
    }

    return(
        <>
        <section className="bg-black p-[40px_0px] -mt-[10px]">
            <div className="container flex flex-wrap gap-[30px] max-sm:gap-x-[12px] max-sm:gap-y-[28px] justify-between items-start">
                <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="w-[36%] max-md:w-[100%] flex flex-col gap-[10px] -mt-[15px]">
                    <Logo color="white-text" isAdmin={false}></Logo>

                    <p className="text-muted-sm max-w-[250px] white-text">Discover what you love, shop what you deserve. Your next favorite thing is just a click away.</p>
                </div>

                {footerGroups.map((group)=>(
                    <div key={group.title} data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex-1 max-sm:flex-none max-sm:w-[30%] flex flex-col gap-[10px]">
                        <h2 className="footer-title white-text">{group.title}</h2>
                        {group.links.filter((link)=>!(link.isGuestOnly && isSignedIn)).map((link)=>(
                            <Link key={link.label} to={link.to} className="text-muted-sm link white-text">{link.label}</Link>
                        ))}
                    </div>
                ))}
            </div>
        </section>

        <section id="copyright" className="bg-[#000000] p-[20px_0px] max-sm:p-[16px_0px]">
            <div className="container flex gap-[16px] max-sm:gap-[12px] items-center justify-between max-sm:flex-col">
                <p className="font-satoshi text-[length:14px] max-sm:text-[length:12px] max-sm:text-center text-[#ffffff]">Copyright 2026 Supple. All rights reserved.</p>

                <div className="flex gap-[8px] max-sm:gap-[6px] items-stretch max-md:flex-wrap max-sm:justify-center">
                    {/* plain pictures , they are not buttons */}
                    {paymentMethods.map((item)=>(
                        <span key={item.alt} title={item.alt} className="payment-logo">
                            <img src={item.src} alt={item.alt} className="block w-auto"></img>
                        </span>
                    ))}
                </div>
            </div>
        </section>
        </>

    )
}
