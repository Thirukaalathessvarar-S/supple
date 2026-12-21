import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchRelatedFor} from '../../store/asyncThunk/productThunk.ts'
import {ProductCard} from '../card/ProductCard.tsx'
import type {RelatedForItemsProps} from '../../interfaces/types.ts'

// four products like the ones in the cart , the order or the product page
export function RelatedForItems({ids , className = ''} : RelatedForItemsProps){
    const dispatch = useDispatch<AppDispatch>();
    const relatedFor = useSelector((state:RootState)=>state.productDetail.relatedFor);
    // a quantity change keeps the same ids , so only a new or removed product asks again
    const idsKey = ids.slice(0 , 20).join(',');

    useEffect(()=>{
        if(idsKey===''){
            return;
        }
        const request = dispatch(fetchRelatedFor(idsKey.split(',')));
        return ()=>{
            request.abort();      // skip a stale response
        };
    },[idsKey])

    if(idsKey==='' || relatedFor.length===0){
        return null;
    }

    return(
        <section id="related-for-items" className={`pb-[90px] max-md:pb-[60px] ${className}`}>
            <div className="container">
                <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="serif-title mb-[30px]">You may also like</h2>
                <div className="flex flex-wrap gap-[20px] max-sm:gap-x-[12px]">
                    {relatedFor.map((product , index)=>(
                        <ProductCard key={product._id} _id={product._id} slug={product.slug} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} aos={['fade-right' , 'zoom-in' , 'zoom-in' , 'fade-left'][index]}></ProductCard>
                    ))}
                </div>
            </div>
        </section>
    )
}
