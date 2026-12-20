import {useState} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {changeCartQuantity} from '../../store/asyncThunk/cartThunk.ts'
import type {Cart as CartType} from '../../interfaces/types.ts'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {CartItem} from './CartItem.tsx'
import {PromoCode} from '../../components/common/PromoCode.tsx'
import {RelatedForItems} from '../../components/common/RelatedForItems.tsx'
import {CartItemSkeleton} from '../../components/card/CartItemSkeleton.tsx'
import {wholeRupees} from '../../utils/rupees.ts'
import usePageTitle from '../../hooks/UsePageTitle.ts'

export function Cart(){
    usePageTitle('Your cart');
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const {items:visibleItems , loading , savingId} = useSelector((state:RootState)=>state.cart);
    const {promo:usePromo} = useSelector((state:RootState)=>state.order);
    // a sold out product stays in the cart with a notice , but it is not part of the total or the promo code
    const availableItems = visibleItems.filter((cartItem)=>cartItem.stock > 0);
    const hasUnavailable = availableItems.length < visibleItems.length;
    const subtotal =availableItems.reduce((sum , cartItem)=>sum + cartItem.price * cartItem.quantity , 0);
    const shipping = 0; // free shipping
    // the discount is what the server said , same rounding as the checkout
    const discount = usePromo?.discount ?? 0;
    const total = Math.round((subtotal - discount + shipping) * 100) / 100;
    const isSignedIn = Boolean(auth.accessToken);
    // the heading counts pieces , 3 desks are 3 , not 1
    const units = visibleItems.reduce((sum , cartItem)=>sum + cartItem.quantity , 0);
    const crumbs = [{label:'Your shopping cart' , to:'/cart'}];

    // below 1 drops the whole cart entry , the row stays busy until the cart is loaded again
    function change(cartItem:CartType , quantity:number){
        dispatch(changeCartQuantity({productId:cartItem.productId , quantity , token:auth.accessToken ?? ''}));
    }

    function handleAdd(cartItem:CartType){
        change(cartItem , cartItem.quantity + 1);
    }

    function handleMinus(cartItem:CartType){
        change(cartItem , cartItem.quantity - 1);
    }

    // the trash button asks first , the product leaves only after yes
    const [useRemoving , setRemoving] = useState<CartType | null>(null);

    function handleRemove(cartItem:CartType){
        change(cartItem , 0);
    }

    if(loading && visibleItems.length===0){
        return(
            <>
                <section id="cart-loading" className="bg-[#F5F6FA] pb-[120px] pt-[40px] max-lg:pb-[90px] max-sm:pb-[60px]">
                    <div className="container flex">
                        <div className="w-[64%] max-lg:w-[58%] max-md:w-[100%] card overflow-hidden">
                            {Array.from({length:3}).map((_ , i)=>(<CartItemSkeleton key={i}></CartItemSkeleton>))}
                        </div>
                    </div>
                </section>
            </>
        )
    }

    if(visibleItems.length===0){
        return(
            <>
                <section id="cart-empty" className="bg-[#F5F6FA] pb-[120px] pt-[20px] max-lg:pb-[90px] max-sm:pb-[60px]">
                    <Breadcrumb crumbs={crumbs} isPlain={true}></Breadcrumb>
                    <div className="container flex flex-col gap-[40px] max-md:gap-[30px] mt-[20px]">
                        <h1 data-aos="fade" data-aos-once={true} data-aos-duration={1300} className="serif-title text-center">My cart (0)</h1>
                        {isSignedIn ?
                            <EmptyState alt="No items in cart" title="Your cart is empty" text="Looks like you haven't added anything yet" label="Continue shopping" to="/"></EmptyState>
                            : <EmptyState alt="No items in cart" title="Your cart is empty" text="Sign in to see your cart" label="Sign in" to="/login"></EmptyState>
                        }
                    </div>
                </section>
            </>
        )
    }

    return(
        <>
            <section id="cart" className="bg-[#F5F6FA] pb-[120px] pt-[20px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <Breadcrumb crumbs={crumbs} isPlain={true}></Breadcrumb>
                <div className="container mt-[20px] mb-[50px] max-md:mb-[30px]">
                    <h1 data-aos="fade" data-aos-once={true} data-aos-duration={1300} className="serif-title text-center">My cart ({units})</h1>
                </div>

                <div className="container flex flex-wrap justify-between gap-y-[24px]">
                    {/* cart table */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="w-[64%] max-lg:w-[58%] max-md:w-[100%] flex flex-col gap-[10px]">
                        <div className="card overflow-hidden">
                            <div className="cart-table-head">
                                <p className="w-[42%]">Product</p>
                                <p className="w-[14%]">Price</p>
                                <p className="w-[22%]">Quantity</p>
                                <p className="w-[14%]">Subtotal</p>
                                <p className="w-[8%]"></p>
                            </div>
                            {visibleItems.map((cartItem)=>(
                                <CartItem key={cartItem.productId} productId={cartItem.productId} image={cartItem.image} title={cartItem.title} price={cartItem.price} quantity={cartItem.quantity} stock={cartItem.stock} isSaving={savingId===cartItem.productId} onAdd={()=>handleAdd(cartItem)} onMinus={()=>handleMinus(cartItem)} onRemove={()=>setRemoving(cartItem)}></CartItem>
                            ))}
                        </div>
                    </div>

                    {/* summary */}
                    <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="w-[33%] max-lg:w-[39%] max-md:w-[100%] self-start card flex flex-col gap-[20px] p-[20px] max-lg:p-[16px] max-sm:p-[12px]">
                        <PromoCode items={availableItems} variant="promo-box-line"></PromoCode>

                        <div className="flex flex-col">
                            <p className="cart-summary-title mb-[6px]">Order Summary</p>
                            <div className="cart-summary-row"><span className="cart-row">Products Value</span><span className="cart-row">₹ {wholeRupees(subtotal)}</span></div>
                            {usePromo && <div className="cart-summary-row"><span className="cart-row">Discount ({usePromo.code})</span><span className="green-text">− ₹ {wholeRupees(discount)}</span></div>}
                            <div className="cart-summary-row"><span className="cart-row">Estimated shipping &amp; Handling</span><span className="green-text">Free</span></div>
                            <div className="cart-total-row"><span className="cart-total">Total</span><span className="cart-total">₹ {wholeRupees(total)}</span></div>
                            {availableItems.length===0 ?
                                <Button isDisabled={true} label="Check out" variant="btn btn-lg btn-block btn-hide-phone" className="mt-[16px] disabled:opacity-40"></Button>
                                : <Link to="/checkout" className="btn btn-lg btn-block btn-hide-phone mt-[16px]">Check out</Link>
                            }
                            {hasUnavailable && <p className="text-muted-sm mt-[8px]">Unavailable items are not in this order</p>}
                        </div>
                    </div>
                </div>
            </section>

            {/* the grey cart ends right above , so this section needs its own top space */}
            <RelatedForItems ids={visibleItems.map((cartItem)=>cartItem.productId)} className="pt-[90px] max-md:pt-[60px]"></RelatedForItems>

            {/* phones only , the total and check out stay on screen , it stops above the footer */}
            <div className="buy-bar">
                <div className="flex flex-col">
                    <p className="text-muted-sm">Total</p>
                    <p className="cart-total">₹ {wholeRupees(total)}</p>
                </div>
                {availableItems.length===0 ?
                    <Button isDisabled={true} label="Check out" variant="btn btn-lg" className="max-sm:w-[55%] disabled:opacity-40"></Button>
                    : <Link to="/checkout" className="btn btn-lg max-sm:w-[55%]">Check out</Link>
                }
            </div>

            {useRemoving && <ConfirmModal icon="fa-trash" title="Remove product?" text={`${useRemoving.title} will leave your cart.`} label="Remove" variant="btn-danger" action={()=>handleRemove(useRemoving)} onClose={()=>setRemoving(null)}></ConfirmModal>}

        </>
    )
}
