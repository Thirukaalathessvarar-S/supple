import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useNavigate , useSearchParams} from 'react-router'
import {toast} from 'react-hot-toast'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchCart} from '../../store/asyncThunk/cartThunk.ts'
import {fetchProductDetails} from '../../store/asyncThunk/productThunk.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {fetchPoints} from '../../store/asyncThunk/orderThunk.ts'
import {clearPromo} from '../../store/slice/order/orderSlice.ts'
import type {Cart , AddressDefaults , DeliveryOption} from '../../interfaces/types.ts'
import {AddressStep} from './AddressStep.tsx'
import {ShippingStep} from './ShippingStep.tsx'
import {PaymentStep} from './PaymentStep.tsx'
import {RelatedForItems} from '../../components/common/RelatedForItems.tsx'
import location from '../../assets/images/location.png'
import shipping from '../../assets/vector/shipping.svg'
import payment from '../../assets/vector/payment.svg'

// same rounding as the backend : 799 with 10 off is 719.1
function discountedPrice(price:number , discount:number){
    return Math.round(price * (100 - discount)) / 100;
}

export function CheckOutNew(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const buyId = searchParams.get('buy') ?? '';      // set by buy now , checkout from the cart has none
    const buyQuantity = Number(searchParams.get('qty')) || 1;      // picked on the product page
    const [page , setPage] = useState<string>('address');
    const [address , setAddress] = useState<AddressDefaults | null>(null);
    const [delivery , setDelivery] = useState<DeliveryOption>('standard');
    const [orderItems , setOrderItems] = useState<Cart[] | null>(null);      // null until loaded
    const cart = useSelector((state:RootState)=>state.cart);
    const productDetail = useSelector((state:RootState)=>state.productDetail);
    // checkout waits for its own request , the slices may still hold an older cart or product
    const [isCartRequested , setCartRequested] = useState<boolean>(false);
    const [buyRequestId , setBuyRequestId] = useState<string>('');
    const isCartLoaded = isCartRequested && !cart.loading;
    const isBuyLoaded = buyRequestId!=='' && productDetail.latestRequestId===buyRequestId && !productDetail.loading;

    // the free delivery amount the admin set , and the points the shopper can spend
    useEffect(()=>{
        dispatch(fetchSetting());
        dispatch(fetchPoints(auth.accessToken ?? ''));
    },[])

    // the steps share one url , so the router's scroll to top does not run between them
    useEffect(()=>{
        window.scrollTo(0 , 0);
    } , [page])

    // the summary is what this order buys : the buy now product , or a copy of the cart that changes without touching the cart
    // a code from the cart is for the cart , buy now starts without one and leaves none behind
    useEffect(()=>{
        if(buyId===''){
            dispatch(fetchCart(auth.accessToken ?? ''));
            setCartRequested(true);
            return;
        }
        dispatch(clearPromo());
        const request = dispatch(fetchProductDetails(buyId));
        setBuyRequestId(request.requestId);
        return ()=>{
            dispatch(clearPromo());
        };
    } , [buyId])

    useEffect(()=>{
        if(!isCartLoaded || buyId!==''){
            return;
        }
        if(cart.error!==''){
            toast.error('could not load your cart , try again');
            navigate('/cart');
            return;
        }
        if(cart.items.length===0){
            toast('your cart is empty');
            navigate('/cart');
            return;
        }
        // a sold out product is not ordered , it stays in the cart for later
        const availableItems = cart.items.filter((item)=>item.stock > 0);
        if(availableItems.length===0){
            toast.error('these items are currently unavailable');
            navigate('/cart');
            return;
        }
        setOrderItems(availableItems);
    } , [isCartLoaded])

    useEffect(()=>{
        if(!isBuyLoaded){
            return;
        }
        const product = productDetail.item;
        if(productDetail.error!=='' || !product){
            toast.error('product not found');
            navigate('/');
            return;
        }
        if(product.stock < 1){
            toast('out of stock');
            navigate(`/product/${buyId}`);
            return;
        }
        setOrderItems([{productId:product._id , category:product.category?.name ?? '' , title:product.title , image:product.images[0] ?? '' , price:discountedPrice(product.price , product.discount ?? 0) , quantity:Math.min(Math.max(Math.floor(buyQuantity) , 1) , product.stock) , stock:product.stock}]);
    } , [isBuyLoaded])

    return(
        <>
            <section id="new-checkout" className="relative pb-[120px] pt-[40px] max-lg:pb-[90px] max-sm:pyb-[60px]">
                {/* steps */}
                <div className="container flex justify-between items-center max-sm:items-start gap-[20px] max-sm:gap-[12px] pb-[72px] max-lg:pb-[30px] max-sm:pb-[24px]">
                    {/* aos sets opacity 1 on the element it animates , so the step opacity sits on the inner div */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300}>
                        <div className={`flex max-sm:flex-col gap-[4px] max-sm:gap-[6px] items-center max-sm:text-center ${page!=='address' ? 'opacity-[50%]' : ''}`}>
                            <div className="shrink-0"><img src={location} alt="Location pin" className="block w-[100%]"></img></div>
                            <div>
                                <p className="text-muted-sm">Step 1</p>
                                <p className="font-bold">Address</p>
                            </div>
                        </div>
                    </div>

                    {/* the line turns solid once the step before it is done */}
                    <div className={page!=='address' ? 'step-line step-line-done' : 'step-line'}></div>

                    <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300}>
                        <div className={`flex max-sm:flex-col gap-[4px] max-sm:gap-[6px] items-center max-sm:text-center ${page!=='shipping' ? 'opacity-[50%]' : ''}`}>
                            <div className="shrink-0"><img src={shipping} alt="Delivery truck" className="block w-[100%]"></img></div>
                            <div>
                                <p className="text-muted-sm">Step 2</p>
                                <p className="font-bold">Shipping</p>
                            </div>
                        </div>
                    </div>

                    <div className={page==='payment' ? 'step-line step-line-done' : 'step-line'}></div>

                    <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300}>
                        <div className={`flex max-sm:flex-col gap-[4px] max-sm:gap-[6px] items-center max-sm:text-center ${page!=='payment' ? 'opacity-[50%]' : ''}`}>
                            <div className="shrink-0"><img src={payment} alt="Payment card" className="block w-[100%]"></img></div>
                            <div>
                                <p className="text-muted-sm">Step 3</p>
                                <p className="font-bold">Payment</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* current step */}
                {page==='address' ? <AddressStep setPage={setPage} address={address} setAddress={setAddress} delivery={delivery} orderItems={orderItems}/> : page==='shipping' ? <ShippingStep setPage={setPage} address={address} delivery={delivery} setDelivery={setDelivery} orderItems={orderItems}/> : <PaymentStep setPage={setPage} address={address} delivery={delivery} isBuyNow={buyId!==''} orderItems={orderItems} setOrderItems={setOrderItems}/>}
            </section>

            {/* one section under all three steps , the products being ordered are left out */}
            <RelatedForItems ids={(orderItems ?? []).map((item)=>item.productId)}></RelatedForItems>
        </>
    )
}
