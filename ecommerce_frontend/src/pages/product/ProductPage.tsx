import {useParams , useNavigate , useSearchParams} from 'react-router'
import {useEffect , useRef , useState} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchProductDetails} from '../../store/asyncThunk/productThunk.ts'
import type {ProductExtra , DetailTab} from '../../interfaces/types.ts'
import {ProductOverview} from './ProductOverview.tsx'
import {ProductDetails} from './ProductDetails.tsx'
import {RelatedForItems} from '../../components/common/RelatedForItems.tsx'
import {BoughtTogether} from './BoughtTogether.tsx'
import {BuyBar} from './BuyBar.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ProductPageSkeleton} from '../../components/card/ProductPageSkeleton.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'

// shown until the product's details arrive
const emptyExtra: ProductExtra = {tags:[] , stock:0 , warrantyInformation:'' , shippingInformation:'' , reviews:[] , description:'' , returnPolicy:'' , sku:'' , weight:0 , dimensions:{width:'' , height:'' , depth:''}};

export function ProductPage(){
    // the address holds the readable slug , or the id on links made before slugs
    const {id} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const storeItem = useSelector((state:RootState)=>state.product.items.find((item)=>item._id===id || (item.slug!==undefined && item.slug===id)));
    const detail = useSelector((state:RootState)=>state.productDetail);
    const reconnects = useSelector((state:RootState)=>state.shopperNotification.reconnects);
    const openedReconnects = useRef<number>(reconnects);
    const detailsRef = useRef<HTMLElement | null>(null);
    const [searchParams] = useSearchParams();
    // a cart row opens this page with ?qty= , so the page starts from the cart quantity
    const startQuantity = Math.max(1 , Number(searchParams.get('qty')) || 1);
    const [quantity , setQuantity] = useState<number>(startQuantity);
    const [pickedTab , setPickedTab] = useState<DetailTab | null>(null);
    // the slug the page just moved to from an id link , that product is already loaded
    const redirectedTo = useRef<string>('');

    // one request fills both the extra fields and the item , the list in redux has no reviews or tags
    useEffect(()=>{
        if(redirectedTo.current!=='' && redirectedTo.current===id){
            redirectedTo.current = '';
            return;
        }
        window.scrollTo(0 , 0);
        setQuantity(startQuantity);
        setPickedTab(null);
        dispatch(fetchProductDetails(id ?? ''));
    }, [id])

    // the stream came back after a drop , a restock or price drop sent meanwhile loads here
    useEffect(()=>{
        if(reconnects===openedReconnects.current){
            return;
        }
        dispatch(fetchProductDetails(id ?? ''));
    }, [reconnects])

    const fetched = detail.item && (detail.item._id===id || (detail.item.slug!==undefined && detail.item.slug===id)) ? detail.item : undefined;

    // an old id link moves to the readable address , replace keeps the back button as it was
    useEffect(()=>{
        if(fetched?.slug && fetched._id===id){
            redirectedTo.current = fetched.slug;
            navigate(`/product/${fetched.slug}` , {replace:true});
        }
    }, [fetched?._id , id])
    const failed = detail.error!=='' && !detail.loading;
    const productExtra: ProductExtra = fetched ? {...emptyExtra , ...fetched} : emptyExtra;
    const item = storeItem ?? fetched;
    // reviews open first when there are some , they decide a purchase more than the description
    const activeTab = pickedTab ?? (productExtra.reviews.length > 0 ? 'reviews' : 'description');
    // the tab and a shared link say which product this is and what it costs
    const salePrice = item ? Math.round(item.price * (100 - (item.discount ?? 0)) / 100) : 0;
    usePageTitle(item ? `${item.title} , ₹${salePrice.toLocaleString('en-IN')}` : 'Product' , item ? `Buy ${item.title} for ₹${salePrice.toLocaleString('en-IN')} at Supple.` : undefined);

    function handleShowReviews(){
        setPickedTab('reviews');
        detailsRef.current?.scrollIntoView({behavior:'smooth'});
    }

    if(!item){
        if(!failed){
            return(
                <>
                    <ProductPageSkeleton></ProductPageSkeleton>
                </>
            )
        }
        return(
            <>
                <section id="product-missing" className="bg-[var(--bg-soft)] py-[60px] px-[0px] max-md:py-[40px] max-md:px-[0px]">
                    <EmptyState alt="Product not available" title="This product isn't available any more" text="It may have been removed from the store. Search above or keep browsing for something like it." label="Continue shopping" to="/"></EmptyState>
                </section>
            </>
        )
    }

    return(
        <>
            <ProductOverview item={item} productExtra={productExtra} quantity={quantity} onQuantity={setQuantity} onShowReviews={handleShowReviews}></ProductOverview>
            <ProductDetails item={item} productExtra={productExtra} activeTab={activeTab} onTab={setPickedTab} detailsRef={detailsRef}></ProductDetails>
            <RelatedForItems ids={[item._id]}></RelatedForItems>
            <BoughtTogether id={item._id}></BoughtTogether>
            <BuyBar item={item} productExtra={productExtra} quantity={quantity}></BuyBar>
        </>
    )
}
