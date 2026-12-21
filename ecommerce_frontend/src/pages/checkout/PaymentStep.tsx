import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {Link , useNavigate} from 'react-router'
import {toast} from 'react-hot-toast'
import * as yup from 'yup'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {placeOrder} from '../../store/asyncThunk/orderThunk.ts'
import {resetPlaceStatus , clearPromo} from '../../store/slice/order/orderSlice.ts'
import type {CardErrors , PaymentMethod , Cart , OrderBody , PaymentStepProps} from '../../interfaces/types.ts'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import {deliveryOptions} from '../../constants/deliveryOptions.ts'
import {deliveryFeeFor} from '../../utils/deliveryFee.ts'
import {MAX_POINTS_PER_ORDER , RUPEES_PER_POINT} from '../../constants/rewardPoints.ts'
import {cardSchema , upiSchema} from '../../validation/paymentSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {PaymentMethods} from './PaymentMethods.tsx'
import notFound from '../../assets/images/not-found.jpg'
import {Button} from '../../components/common/Button.tsx'
import {PromoCode} from '../../components/common/PromoCode.tsx'
import {wholeRupees} from '../../utils/rupees.ts'
import {CheckoutBar} from './CheckoutBar.tsx'

export function PaymentStep({setPage , address , delivery , isBuyNow , orderItems , setOrderItems} : PaymentStepProps){
    const auth = useSelector((state:RootState)=>state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const visibleItems = orderItems ?? [];
    const subtotal = visibleItems.reduce((sum , item)=>sum + item.price * item.quantity , 0);
    const deliveryChoice = deliveryOptions.find((option)=>option.value===delivery) ?? deliveryOptions[0];
    // the applied code and its refusal come from the order slice
    const {promo:usePromo , placeStatus , saving:isLoading , points} = useSelector((state:RootState)=>state.order);
    const [pointsChosen , setPointsChosen] = useState<number>(0);
    // the discount is what the server said , the client never works it out
    const discount = usePromo?.discount ?? 0;
    const {freeDeliveryFrom:freeFrom , codLimit , deliveryFee:standardFee} = useSelector((state:RootState)=>state.setting);
    // same rounding as the backend , so the amount shown is the amount charged
    const deliveryFee = deliveryFeeFor(deliveryChoice , Math.round((subtotal - discount) * 100) / 100 , freeFrom , standardFee);
    // each point takes RUPEES_PER_POINT off the items after the promo , whole points only , at most the order limit , delivery is not paid with points
    const maxPoints = Math.max(0 , Math.min(points.credited , MAX_POINTS_PER_ORDER , Math.floor(Math.round((subtotal - discount) * 100) / 100 / RUPEES_PER_POINT)));
    // the shopper's pick , kept inside the limit when the order changes
    const pointsOff = Math.min(pointsChosen , maxPoints);
    const pointsDiscount = pointsOff * RUPEES_PER_POINT;
    const total = Math.round((subtotal - discount - pointsDiscount + deliveryFee) * 100) / 100;
    const [cardErrors , setCardErrors] = useState<CardErrors>({});
    const [upiError , setUpiError] = useState<string>('');
    const [useMethod , setMethod] = useState<PaymentMethod>('upi');
    // the admin's limit , a bigger order pays online , the server refuses it too
    const isCodBlocked = codLimit > 0 && total > codLimit;
    const methodLabel = paymentOptions.find((option)=>option.value===useMethod)?.label ?? '';

    // an old 'saved' must not leave the page , the promo box checks a kept code again by itself
    useEffect(()=>{
        dispatch(resetPlaceStatus());
        return ()=>{
            dispatch(resetPlaceStatus());
        };
    },[])

    // the thunk loads the cart again and shows the toast , the shopper sees the new order
    useEffect(()=>{
        if(placeStatus==='saved'){
            dispatch(resetPlaceStatus());
            // replace , so the checkout leaves the history and back does not open the shipping step again
            navigate('/order' , {replace:true});
        }
    },[placeStatus])

    // cash was picked , then the order grew past the limit
    useEffect(()=>{
        if(isCodBlocked && useMethod==='cod'){
            setMethod('upi');
        }
    },[isCodBlocked])

    // the radios sit in one div , so their change events reach it
    function handleMethod(value:string){
        setMethod(value as PaymentMethod);
        setCardErrors({});
        setUpiError('');
    }

    // the summary only changes this order , the cart is not touched until the order is placed
    function handleQuantity(item:Cart , quantity:number){
        if(quantity > item.stock){
            return;
        }
        // at zero the product leaves this order , an empty order shows the empty bag
        const rows = quantity < 1
            ? visibleItems.filter((row)=>row.productId!==item.productId)
            : visibleItems.map((row)=>row.productId===item.productId ? {...row , quantity} : row);
        setOrderItems(rows);

        // an empty order has nothing to discount , the promo box checks the code again for the new items
        if(rows.length===0){
            dispatch(clearPromo());
        }
    }

    async function handlePlaceOrder(formElement:HTMLFormElement){
        if(!address){
            toast('please add your address first');
            setPage('address');
            return;
        }
        const data = Object.fromEntries(new FormData(formElement));
        try{
            if(useMethod==='card'){
                await cardSchema.validate(data , {abortEarly:false});
                setCardErrors({});
            }
            else if(useMethod==='upi'){
                await upiSchema.validate(data.upi);
                setUpiError('');
            }

            // buy now leaves the cart alone , a cart checkout takes only the ordered products out of the cart
            const body: OrderBody = {address:{
                name:address.name ?? '',
                phone:address.phone,
                address:address.address,
                landmark:address.landmark ?? '',
                city:address.city,
                state:address.state,
                pincode:address.pincode
            } , paymentMethod:useMethod , deliveryOption:delivery};
            if(isBuyNow){
                body.buyNow = {productId:visibleItems[0].productId , quantity:visibleItems[0].quantity};
            }
            else{
                body.items = visibleItems.map((item)=>({productId:item.productId , quantity:item.quantity}));
            }
            if(usePromo){
                body.promoCode = usePromo.code;
            }
            if(pointsOff > 0){
                body.pointsToUse = pointsOff;
            }
            // a refused code is dropped by the slice , the thunk shows the toast
            dispatch(placeOrder({body , token:auth.accessToken ?? ''}));
        }
        catch(err){
            if(err instanceof yup.ValidationError && useMethod==='upi'){
                setUpiError(err.message);
                return;
            }
            if(err instanceof yup.ValidationError){
                setCardErrors(collectErrors(err));
            }
        }
    }
    if(orderItems!==null && visibleItems.length===0){
        return(
            <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="container">
                <div className="w-[40%] max-lg:w-[60%] max-sm:w-[85%] mx-auto flex flex-col items-center gap-[20px] text-center card p-[30px] max-sm:p-[20px]">
                    <img src={notFound} alt="Your bag is empty" className="block w-[70%] max-w-full"></img>
                    <div>
                        <h2 className="mb-[8px]">Your bag is empty</h2>
                        <p className="text-muted-sm">Add something to your bag to place an order</p>
                    </div>
                    <Link to="/" className="btn">Continue shopping</Link>
                </div>
            </div>
        )
    }

    return(
        <div className="container flex flex-wrap gap-[30px] items-start">
            {/* payment , promo and points sit here beside the choice they change , not under the summary */}
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="flex-1 max-md:flex-none max-md:w-[100%]">
                <form id="payment-form" onSubmit={(event)=>{event.preventDefault();handlePlaceOrder(event.currentTarget)}}>
                    <h3 className="mb-[20px]">Payment</h3>

                    <PaymentMethods useMethod={useMethod} onMethod={handleMethod} cardErrors={cardErrors} onCardChange={(field)=>setCardErrors(prev => ({ ...prev, [field]: '' }))} upiError={upiError} onUpiChange={()=>setUpiError('')} total={total} codLimit={codLimit}></PaymentMethods>
                </form>

                {/* promo code and points share a row on a wide column */}
                <div className="promo-points-row">
                    <PromoCode items={visibleItems} isBuyNow={isBuyNow} variant="promo-box-line"></PromoCode>

                    {/* points , the server takes them when the order is placed */}
                    {points.credited > 0 &&
                        <div className="promo-box-line flex justify-between items-center gap-[12px] max-sm:gap-[8px] py-[12px] px-[16px] max-sm:px-[12px]">
                            <div className="flex-1 flex flex-col gap-[2px] overflow-hidden">
                                <p className="label">You have {points.credited} {points.credited===1 ? 'point' : 'points'}</p>
                                <p className="text-muted-sm">{maxPoints > 0 ? `₹ ${RUPEES_PER_POINT} each` : 'Nothing left to pay with points'}</p>
                                {pointsOff < maxPoints && <Button onClick={()=>setPointsChosen(maxPoints)} label="Use max" variant="label-link" className="self-start"></Button>}
                            </div>
                            {maxPoints > 0 &&
                                <div className="shrink-0 flex items-center rounded-[10px] border-solid border-[1px] border-(color:--line) bg-(color:--surface)">
                                    <Button onClick={()=>setPointsChosen(Math.max(0 , pointsOff - 1))} isDisabled={pointsOff <= 0} title="Use one less" label="-" variant="qty-btn-sm"></Button>
                                    <span className="label min-w-[24px] text-center">{pointsOff}</span>
                                    <Button onClick={()=>setPointsChosen(Math.min(maxPoints , pointsOff + 1))} isDisabled={pointsOff >= maxPoints} title="Use one more" label="+" variant="qty-btn-sm"></Button>
                                </div>
                            }
                        </div>
                    }
                </div>

                <CheckoutBar total={total}>
                    <Button onClick={()=>setPage('shipping')} label="Back" variant="btn-outline"></Button>
                    <Button type="submit" form="payment-form" isDisabled={isLoading} label={useMethod==='cod' ? 'Place order' : `Pay ₹ ${wholeRupees(total)}`} className="disabled:opacity-40"></Button>
                </CheckoutBar>
            </div>

            {/* summary */}
            <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="card w-[48%] max-md:w-[100%] p-[30px] max-sm:p-[20px]">
                <h3 className="mb-[20px]">Summary</h3>

                <div className="flex flex-col gap-[12px] mb-[24px]">
                    {visibleItems.map((item)=>(
                        <div key={item.productId} className="flex items-center gap-[16px] max-sm:gap-[12px] bg-[var(--bg-soft)] py-[12px] px-[16px] max-sm:px-[12px] rounded-[16px]">
                            <img src={item.image} alt={item.title} className="block max-w-[40px] shrink-0"></img>
                            <div className="flex-1 overflow-hidden flex flex-col gap-[2px]">
                                <p className="label truncate">{item.title}</p>
                                <p className="text-muted-sm truncate">₹ {wholeRupees(item.price)} each</p>
                            </div>
                            {/* minus at 1 takes the product out of this order , it stays in the cart */}
                            <div className="shrink-0 flex items-center rounded-[10px] border-solid border-[1px] border-(color:--line) bg-(color:--surface)">
                                <Button onClick={()=>handleQuantity(item , item.quantity - 1)} title={item.quantity===1 ? 'Remove from this order' : 'Remove one'} label="-" variant="qty-btn-sm"></Button>
                                <span className="label min-w-[24px] text-center">{item.quantity}</span>
                                <Button onClick={()=>handleQuantity(item , item.quantity + 1)} isDisabled={item.quantity >= item.stock} title="Add one" label="+" variant="qty-btn-sm"></Button>
                            </div>
                        </div>
                    ))}
                </div>

                <p className="text-muted-sm">Shipment method</p>
                <p className="label mb-[16px]">{deliveryChoice.label}</p>

                <p className="text-muted-sm">Payment method</p>
                <p className="label mb-[24px]">{methodLabel}</p>

                <div className="flex justify-between mb-[12px]"><p className="label">Subtotal</p><p className="label">₹ {wholeRupees(subtotal)}</p></div>
                <div className="flex justify-between items-center mb-[12px]"><p className="label">Delivery</p>{deliveryFee===0 ? <p className="green-text">Free</p> : <p className="label">₹ {wholeRupees(deliveryFee)}</p>}</div>
                {usePromo && <div className="flex justify-between items-center mb-[12px]"><p className="label">Discount ({usePromo.code})</p><p className="green-text">− ₹ {wholeRupees(usePromo.discount)}</p></div>}
                {pointsOff > 0 && <div className="flex justify-between items-center mb-[12px]"><p className="label">Points ({pointsOff})</p><p className="green-text">− ₹ {wholeRupees(pointsDiscount)}</p></div>}
                <div className="flex justify-between"><p className="label">Total</p><p className="label">₹ {wholeRupees(total)}</p></div>
            </div>

            {isLoading ? <LoadingModal></LoadingModal> : ''}
        </div>
    )
}

// fixed to the screen , so it covers the whole page and the header whatever the page scroll or the parent is
function LoadingModal(){
    return(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#ffffff]">
            <div className=" container bg-[#ffffff]">
                <p className="text-[var(--muted)] text-center"><i className="fa-solid fa-spinner"></i> loading...</p>
            </div>
        </div>
    )
}
