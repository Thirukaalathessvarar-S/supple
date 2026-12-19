import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {returnWindowDays} from '../../constants/returnOptions.ts'
import {wholeRupees} from '../../utils/rupees.ts'

// what the shopper gets , right under the hero , the delivery amount is the one the admin sets in settings
export function TrustStrip(){
    const dispatch = useDispatch<AppDispatch>();
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);

    useEffect(()=>{
        dispatch(fetchSetting());
    },[])

    const items = [
        {icon:'fa-truck-fast' , title:'Free delivery' , text:freeFrom===null ? '' : `On orders of ₹ ${wholeRupees(freeFrom)} or more`},
        {icon:'fa-money-bill-wave' , title:'Cash on delivery' , text:'Pay when your order arrives'},
        {icon:'fa-rotate-left' , title:'Easy returns' , text:`Within ${returnWindowDays} days of delivery`},
        {icon:'fa-lock' , title:'Secure payment' , text:'Pay by card , UPI or cash'}
    ];

    return(
        <section id="trust-strip" className="bg-[var(--bg-soft)] py-[24px] px-[0px] max-sm:py-[20px] max-sm:px-[0px]">
            <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container flex flex-wrap gap-[20px] max-lg:gap-y-[16px]">
                {items.filter((item)=>item.text!=='').map((item)=>(
                    <div key={item.title} className="flex items-center gap-[12px] w-[23%] max-lg:w-[48%] max-sm:w-[100%]">
                        <span className="shrink-0 py-[12px] px-[12px] rounded-full bg-(color:--surface) text-[color:var(--ink)]"><i className={`fa-solid ${item.icon} fa-fw`}></i></span>
                        <div className="flex flex-col gap-[2px]">
                            <p className="label">{item.title}</p>
                            <p className="text-muted-sm">{item.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
