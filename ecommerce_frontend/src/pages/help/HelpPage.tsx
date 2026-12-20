import {useEffect} from 'react'
import {useParams , Link} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {helpPages} from '../../constants/helpPages.ts'
import {returnWindowDays} from '../../constants/returnOptions.ts'
import usePageTitle from '../../hooks/UsePageTitle.ts'
import {NotFound} from '../NotFound.tsx'

// about , contact , shipping , returns , privacy and terms , one page each , the footer links them
export function HelpPage(){
    const {page} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const {freeDeliveryFrom , deliveryFee , codLimit , contactPhone , contactEmail , contactAddress} = useSelector((state:RootState)=>state.setting);
    const pages = helpPages({freeDeliveryFrom , deliveryFee , codLimit , contactPhone , contactEmail , contactAddress , returnWindowDays});
    const shown = pages.find((item)=>item.slug===page);
    usePageTitle(shown?.title ?? 'Page not found');

    // the amounts and the contact lines come from Settings
    useEffect(()=>{
        dispatch(fetchSetting());
    },[])

    if(!shown){
        return <NotFound></NotFound>;
    }

    return(
        <section id="help" className="bg-[var(--bg-soft)] pt-[48px] pb-[90px] max-md:pt-[32px] max-md:pb-[60px]">
            <div className="container flex items-start gap-[24px] max-md:flex-col">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="card w-[24%] max-lg:w-[30%] max-md:w-[100%] flex flex-col max-md:flex-row max-md:flex-wrap gap-[4px] p-[12px]">
                    {pages.map((item)=>(
                        <Link key={item.slug} to={`/help/${item.slug}`} className={item.slug===shown.slug ? 'help-link help-link-active' : 'help-link'}>{item.title}</Link>
                    ))}
                </div>

                <article data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="card flex-1 max-md:w-[100%] flex flex-col gap-[20px] p-[32px] max-sm:p-[20px]">
                    <div className="flex flex-col gap-[8px]">
                        <h1 className="serif-title">{shown.title}</h1>
                        <p className="text-muted-sm">{shown.intro}</p>
                    </div>
                    {shown.sections.map((section)=>(
                        <div key={section.heading} className="flex flex-col gap-[6px]">
                            <h2 className="label">{section.heading}</h2>
                            <p className="text-muted-sm wrap-anywhere">{section.text}</p>
                        </div>
                    ))}
                </article>
            </div>
        </section>
    )
}
