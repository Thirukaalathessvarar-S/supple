import {useEffect , useState} from 'react'
import {LayoutGroup} from 'motion/react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchTrendingCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {cardImage} from '../../utils/cardImage.ts'
import type {TrendingProps , TrendingCategory} from '../../interfaces/types.ts'
import {TrendingCard} from '../../components/card/TrendingCard.tsx'
import {TrendingCardSkeleton} from '../../components/card/TrendingCardSkeleton.tsx'
import useIsSmallScreen from '../../hooks/UseIsSmallScreen.ts'

export function Trending({trendingRef} : TrendingProps){
    const dispatch = useDispatch<AppDispatch>();
    const {trending , trendingLoading} = useSelector((state:RootState)=>state.category);
    // each row keeps its last hovered card open
    const [topActive , setTopActive] = useState<number>(0);
    // null = not hovered yet , so the last card is active
    const [bottomActive , setBottomActive] = useState<number | null>(null);
    const isSmallScreen = useIsSmallScreen();

    useEffect(()=>{
        dispatch(fetchTrendingCategories());
    },[dispatch])

    if(!trendingLoading && trending.length===0){
        return null;
    }

    const topRow = trending.slice(0 , 3);
    const bottomRow = trending.slice(3 , 6);
    const openBottom = bottomActive ?? bottomRow.length - 1;

    // a category without a description says trending now
    function renderCard(category:TrendingCategory , tone:number , isOpen:boolean , onOpen:()=>void){
        return(
            <TrendingCard key={category._id} eyebrow={category.description || 'Trending now'} title={category.name} image={cardImage(category.image)} alt={category.name} tone={tone} to={`/special/${encodeURIComponent(category.name.toLowerCase())}`} isOpen={isOpen} onOpen={onOpen}></TrendingCard>
        )
    }

    return(
        <section ref={trendingRef} id="special-category" className="pb-[120px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <div className="container flex justify-between mb-[40px]">
                    <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="serif-title">Popular Picks</h2>
                </div>

                {trendingLoading && trending.length===0 ?
                    (isSmallScreen ? [6] : [3 , 3]).map((count , row)=>(
                        <div key={row} className={`container flex flex-wrap gap-[20px] ${row===1 ? 'mt-[20px]' : ''}`}>
                            {Array.from({length:count}).map((_ , i)=>(<TrendingCardSkeleton key={i}></TrendingCardSkeleton>))}
                        </div>
                    )) :

                    isSmallScreen ?
                        // no hover on touch screens , so every card shows open
                        <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container flex flex-wrap gap-[20px]">
                            {trending.slice(0 , 6).map((category , index)=>renderCard(category , index + 1 , true , ()=>{}))}
                        </div> :

                        // aos sits on the rows , the cards' own transform belongs to motion
                        <LayoutGroup>
                            <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container flex gap-[20px]">
                                {topRow.map((category , index)=>renderCard(category , index + 1 , topActive===index , ()=>setTopActive(index)))}
                            </div>

                            {bottomRow.length > 0 &&
                                <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container flex gap-[20px] mt-[20px]">
                                    {bottomRow.map((category , index)=>renderCard(category , index + 4 , openBottom===index , ()=>setBottomActive(index)))}
                                </div>
                            }
                        </LayoutGroup>
                }
            </section>
    )
}
