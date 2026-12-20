import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import ReactSlick from 'react-slick'
import 'slick-carousel/slick/slick.css'
import AOS from 'aos'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchBanners} from '../../store/asyncThunk/bannerThunk.ts'
import {isLiveBanner , isShownToday} from '../../utils/banner.ts'
import type {HeroBannerProps} from '../../interfaces/types.ts'
import {HeroSlide} from './HeroSlide.tsx'

// react-slick is a commonjs package , vite can hand back the module object instead of the component
const Slider = (ReactSlick as unknown as {default?:typeof ReactSlick}).default ?? ReactSlick;

export function HeroBanner({homeRef} : HeroBannerProps){
    const dispatch = useDispatch<AppDispatch>();
    const banners = useSelector((state:RootState)=>state.banner.items);
    // an old layout banner is left out , with none the hero stays empty
    // a banner switched off or outside its dates stays hidden too
    const slides = banners.filter((banner)=>isLiveBanner(banner) && isShownToday(banner));
    const hasMany = slides.length > 1;
    // how many times each slide came on screen , by slide index
    const [plays , setPlays] = useState<number[]>([]);
    const sliderRef = useRef<ReactSlick>(null);

    // no arrows or dots , the slides move on by themselves
    const sliderSettings = {
        dots:false,
        arrows:false,
        infinite:hasMany,
        // always on , slick stays paused for good if it mounts with autoplay off before the banners arrive
        autoplay:true,
        // the letters and the rest take about 4 seconds , so a slide stays a few seconds after that
        autoplaySpeed:7000,
        speed:600,
        slidesToShow:1,
        slidesToScroll:1,
        pauseOnHover:false,
        // the slide coming in gets a new play , so its animations run again
        beforeChange:(_current:number , next:number)=>{
            // slick does not restart its timer after a drag , so the dragged in slide could leave before its letters land
            sliderRef.current?.slickPlay();
            setPlays((prev)=>{
                const copy = [...prev];
                copy[next] = (copy[next] ?? 0) + 1;
                return copy;
            });
        },
    };

    useEffect(()=>{
        dispatch(fetchBanners());
    },[])

    // new slide elements are on the page , aos looks for them again once they are painted
    useEffect(()=>{
        const timer = setTimeout(()=>AOS.refreshHard() , 50);
        return ()=>{
            clearTimeout(timer);
        };
    },[plays , banners])

    return(
        // slick lets the slides be dragged by hand , so the pointer shows it can be moved
        <section ref={homeRef} id="banner" className="relative overflow-hidden cursor-pointer">
            {slides.length > 0 &&
                <Slider ref={sliderRef} {...sliderSettings}>
                    {slides.map((slide , index)=>(
                        <HeroSlide key={slide._id} banner={slide} play={plays[index] ?? 0}></HeroSlide>
                    ))}
                </Slider>
            }
        </section>
    )
}
