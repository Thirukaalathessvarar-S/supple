import {Link} from 'react-router'
import gPay from '../../assets/vector/g-pay.svg'
import applePay from '../../assets/vector/apple-pay.svg'
import paypal from '../../assets/vector/paypal.svg'
import visa from '../../assets/vector/visa.svg'
import mastercard from '../../assets/vector/mastercard.svg'
import {Logo} from '../common/Logo.tsx'
import {Button} from '../common/Button.tsx'
import {footerGroups} from '../../constants/footerLinks.ts'

const paymentMethods = [
    {src:gPay , alt:'Google Pay'},
    {src:applePay , alt:'Apple Pay'},
    {src:paypal , alt:'PayPal'},
    {src:visa , alt:'Visa'},
    {src:mastercard , alt:'Mastercard'}
]

export function Footer(){
    return(
        <>
        <section className="bg-black p-[40px_0px] -mt-[10px]">
            <div className="container flex flex-wrap gap-[30px] max-sm:gap-x-[12px] max-sm:gap-y-[28px] justify-between items-start">
                <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="w-[36%] max-md:w-[100%] flex flex-col gap-[10px] -mt-[15px]">
                    <Logo color="white-text" isAdmin={false}></Logo>

                    <p className="text-muted-sm max-w-[250px] white-text">Discover what you love, shop what you deserve. Your next favorite thing is just a click away.</p>
                </div>

                {footerGroups.map((group)=>(
                    <div key={group.title} data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex-1 max-sm:flex-none max-sm:w-[47%] flex flex-col gap-[10px]">
                        <h2 className="footer-title white-text">{group.title}</h2>
                        {group.links.map((link)=>(
                            <Link key={link.label} to={link.to} className="text-muted-sm link white-text">{link.label}</Link>
                        ))}
                    </div>
                ))}
            </div>
        </section>

        <section id="copyright" className="bg-[#000000] p-[20px_0px] max-sm:p-[16px_0px]">
            <div className="container flex gap-[16px] max-sm:gap-[12px] items-center justify-between max-sm:flex-col">
                <p className="font-satoshi text-[length:14px] max-sm:text-[length:12px] max-sm:text-center text-[#ffffff]">supple@2026-2027 .All Rights reserved</p>

                <div className="flex gap-[8px] max-sm:gap-[6px] items-stretch max-md:flex-wrap max-sm:justify-center">
                    {paymentMethods.map((item)=>(
                        <Button key={item.alt} title={item.alt} variant="payment-badge">
                            <img src={item.src} alt={item.alt} className="block w-auto"></img>
                        </Button>
                    ))}
                </div>
            </div>
        </section>
        </>

    )
}
