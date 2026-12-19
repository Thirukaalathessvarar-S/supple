import {useParams} from 'react-router'
import {useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchProductDetails} from '../../store/asyncThunk/productThunk.ts'
import type {ProductExtra} from '../../interfaces/types.ts'
import {ProductOverview} from './ProductOverview.tsx'
import {ProductDetails} from './ProductDetails.tsx'
import {RelatedForItems} from '../../components/common/RelatedForItems.tsx'
import {BoughtTogether} from './BoughtTogether.tsx'
import notFound from '../../assets/images/404.png'

// shown until the product's details arrive
const emptyExtra: ProductExtra = {tags:[] , stock:0 , warrantyInformation:'' , shippingInformation:'' , reviews:[] , description:'' , returnPolicy:'' , sku:'' , weight:0 , dimensions:{width:'' , height:'' , depth:''}};

export function ProductPage(){
    const {id} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const storeItem = useSelector((state:RootState)=>state.product.items.find((item)=>item._id===id));
    const detail = useSelector((state:RootState)=>state.productDetail);
    const reconnects = useSelector((state:RootState)=>state.shopperNotification.reconnects);
    const openedReconnects = useRef<number>(reconnects);

    // one request fills both the extra fields and the item , the list in redux has no reviews or tags
    useEffect(()=>{
        window.scrollTo(0 , 0);
        dispatch(fetchProductDetails(id ?? ''));
    }, [id])

    // the stream came back after a drop , a restock or price drop sent meanwhile loads here
    useEffect(()=>{
        if(reconnects===openedReconnects.current){
            return;
        }
        dispatch(fetchProductDetails(id ?? ''));
    }, [reconnects])

    const fetched = detail.item?._id===id ? detail.item : undefined;
    const failed = detail.error!=='' && !detail.loading;
    const productExtra: ProductExtra = fetched ? {...emptyExtra , ...fetched} : emptyExtra;
    const item = storeItem ?? fetched;

    if(!item){
        if(!failed){
            return null;
        }
        return(
            <>
                <img data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} src={notFound} alt="404 not found" className="block mx-auto max-w-full"></img>
            </>
        )
    }

    return(
        <>
            <ProductOverview item={item} productExtra={productExtra}></ProductOverview>
            <ProductDetails item={item} productExtra={productExtra}></ProductDetails>
            <RelatedForItems ids={[item._id]}></RelatedForItems>
            <BoughtTogether id={item._id}></BoughtTogether>
        </>
    )
}
