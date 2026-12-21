import {useEffect} from 'react'
import {Link , useLocation} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import type {FooterGroup , FooterLink} from '../../interfaces/types.ts'
import gPay from '../../assets/vector/g-pay.svg'
import visa from '../../assets/vector/visa.svg'
import mastercard from '../../assets/vector/mastercard.svg'
import {Logo} from '../common/Logo.tsx'
import {footerGroups} from '../../constants/footerLinks.ts'

// the store's own pages , they sit under the copyright so the three link columns stay one row on phones
const helpLinks = [
    {label:'About' , to:'/help/about'},
    {label:'Contact' , to:'/help/contact'},
    {label:'Shipping' , to:'/help/shipping'},
    {label:'Returns' , to:'/help/returns'},
    {label:'Privacy' , to:'/help/privacy'},
    {label:'Terms' , to:'/help/terms'},
]

// only what checkout takes : upi apps , visa and mastercard cards , cash is not a logo
const paymentMethods = [
    {src:gPay , alt:'Google Pay and other UPI apps'},
    {src:visa , alt:'Visa'},
    {src:mastercard , alt:'Mastercard'}
]

export function Footer(){
    const dispatch = useDispatch<AppDispatch>();
    const isSignedIn = useSelector((state:RootState)=>state.auth.username!=='');
    const categories = useSelector((state:RootState)=>state.category.items);
    const {contactPhone , contactEmail , contactAddress} = useSelector((state:RootState)=>state.setting);
    const {pathname} = useLocation();

    // the shop column and the contact lines come from the store's own data , so a rename shows here too
    useEffect(()=>{
        dispatch(fetchCategories());
        dispatch(fetchSetting());
    },[])

    // up to four categories that have something to buy , each opens its own page
    const shopLinks: FooterLink[] = categories.filter((category)=>category.productCount > 0).slice(0 , 4).map((category)=>({label:category.name , to:`/special/${category.name.toLowerCase()}`}));
    const groups: FooterGroup[] = [{title:'Shop' , links:shopLinks} , ...footerGroups].filter((group)=>group.links.length > 0);
    const hasContact = contactPhone!=='' || contactEmail!=='' || contactAddress!=='';

    const isCheckout = pathname==='/checkout';

    return(
        <>
        <section className="bg-black p-[40px_0px] -mt-[10px]">
            <div className="container flex flex-wrap gap-[30px] max-sm:gap-x-[12px] max-sm:gap-y-[28px] justify-between items-start">
                <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="w-[36%] max-md:w-[100%] flex flex-col gap-[10px] -mt-[15px]">
                    <Logo color="white-text" isAdmin={false}></Logo>

                    <p className="text-muted-sm max-w-[250px] white-text">Discover what you love, shop what you deserve. Your next favorite thing is just a click away.</p>
                </div>

                {groups.map((group)=>(
                    <div key={group.title} data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex-1 max-sm:flex-none max-sm:w-[30%] flex flex-col gap-[10px]">
                        <h2 className="footer-title white-text">{group.title}</h2>
                        {group.links.filter((link)=>!(link.isGuestOnly && isSignedIn)).map((link)=>(
                            <Link key={link.label} to={link.to} className="text-muted-sm link white-text">{link.label}</Link>
                        ))}
                        {group.title==='Orders and help' && hasContact &&
                            <>
                                {contactPhone!=='' && <a href={`tel:+91${contactPhone}`} className="text-muted-sm link white-text"><i className="fa-solid fa-phone fa-fw"></i> +91 {contactPhone}</a>}
                                {contactEmail!=='' && <a href={`mailto:${contactEmail}`} className="text-muted-sm link white-text wrap-anywhere"><i className="fa-solid fa-envelope fa-fw"></i> {contactEmail}</a>}
                                {contactAddress!=='' && <p className="text-muted-sm white-text"><i className="fa-solid fa-location-dot fa-fw"></i> {contactAddress}</p>}
                            </>
                        }
                    </div>
                ))}
            </div>
        </section>

        <section id="copyright" className="bg-[#000000] p-[20px_0px] max-sm:p-[16px_0px]">
            <div className="container flex gap-[16px] max-sm:gap-[12px] items-center justify-between max-sm:flex-col">
                <div className="flex flex-col gap-[8px] max-sm:items-center">
                    <p className="font-satoshi text-[length:14px] max-sm:text-[length:12px] max-sm:text-center text-[#ffffff]">Copyright 2026 Supple. All rights reserved.</p>
                    {/* the store's own pages , one line under the copyright */}
                    <div className="flex flex-wrap gap-x-[14px] gap-y-[6px] max-sm:justify-center">
                        {helpLinks.map((link)=>(
                            <Link key={link.to} to={link.to} className="text-muted-sm link white-text">{link.label}</Link>
                        ))}
                    </div>
                </div>

                <div className="flex gap-[8px] max-sm:gap-[6px] items-stretch max-md:flex-wrap max-sm:justify-center">
                    {/* plain pictures , they are not buttons */}
                    {paymentMethods.map((item)=>(
                        <span key={item.alt} title={item.alt} className="payment-logo">
                            <img src={item.src} alt={item.alt} className="block w-auto"></img>
                        </span>
                    ))}
                </div>
            </div>

            {/* the checkout bar is pinned to the bottom on tablets and phones , this keeps the strip clear of it */}
            {isCheckout && <div className="hidden max-lg:block pb-[72px]"></div>}
        </section>
        </>

    )
}
