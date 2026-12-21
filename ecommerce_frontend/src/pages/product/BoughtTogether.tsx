import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchBoughtTogether} from '../../store/asyncThunk/productThunk.ts'
import {ProductCard} from '../../components/card/ProductCard.tsx'
import type {BoughtTogetherProps} from '../../interfaces/types.ts'

// only real orders count , so most products have none and the section stays hidden
export function BoughtTogether({id} : BoughtTogetherProps){
    const dispatch = useDispatch<AppDispatch>();
    const boughtTogether = useSelector((state:RootState)=>state.productDetail.boughtTogether);

    useEffect(()=>{
        dispatch(fetchBoughtTogether(id));
    }, [id])

    if(boughtTogether.length===0){
        return null;
    }

    return(
        <section id="bought-together" className="pb-[90px] max-md:pb-[60px]">
            <div className="container">
                <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="serif-title mb-[30px]">Frequently Bought Together</h2>
                <div className="flex flex-wrap gap-[20px] max-sm:gap-x-[12px]">
                    {boughtTogether.map((product , index)=>(
                        <ProductCard key={product._id} _id={product._id} slug={product.slug} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} aos={['fade-right' , 'zoom-in' , 'zoom-in' , 'fade-left'][index]}></ProductCard>
                    ))}
                </div>
            </div>
        </section>
    )
}
