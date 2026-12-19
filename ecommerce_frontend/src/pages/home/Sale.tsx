import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {Link} from 'react-router'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchSale} from '../../store/asyncThunk/saleThunk.ts'
import {isLightColor} from '../../utils/readableText.ts'

// the admin edits this section in /admin/sale , nothing shows until it is saved once
export function Sale(){
    const dispatch = useDispatch<AppDispatch>();
    const sale = useSelector((state:RootState)=>state.sale.sale);

    useEffect(()=>{
        dispatch(fetchSale());
    },[])

    if(!sale){
        return null;
    }

    // a light colour behind the text turns the text dark , a picture behind it keeps the text white
    const isLight = sale.bgImage==='' && isLightColor(sale.bgColor);

    // the last word of the heading is a little bolder , Big Summer Sale
    const words = sale.heading.split(' ');
    const lastWord = words.pop();

    // both images get the same width , so the text always sits in the middle
    return(
        // the colour is any colour the admin picked , so it goes in as a css variable and the class paints with it
        <section ref={(element)=>element?.style.setProperty('--sale-bg' , sale.bgColor)} id="sale" className={`sale-section ${isLight ? 'sale-light' : ''}`}>
            {sale.bgImage!=='' && <img src={sale.bgImage} alt={`${sale.heading} background`} className="sale-bg-image"></img>}

            <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="relative w-[30%] max-md:w-[46%] max-md:order-2">
                <img src={sale.leftImage} alt={sale.leftImageAlt} className="sale-image"></img>
            </div>

            <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="relative w-[40%] max-md:w-[100%] flex flex-col items-center self-center text-center px-[16px]">
                <h2 className="sale-heading">{words.join(' ')} <span className="font-[300]">{lastWord}</span></h2>
                <p className="sale-text">{sale.description}</p>
                <Link to={sale.link} className="btn-reverse">Shop Now</Link>
            </div>

            <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="relative w-[30%] max-md:w-[46%] max-md:order-3">
                <img src={sale.rightImage} alt={sale.rightImageAlt} className="sale-image"></img>
            </div>
        </section>
    )
}
