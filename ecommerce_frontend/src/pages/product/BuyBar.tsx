import {Link , useNavigate} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import toast from 'react-hot-toast'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {addToCart} from '../../store/asyncThunk/cartThunk.ts'
import type {BuyBarProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {NotifyMeButton} from '../../components/button/NotifyMeButton.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'
import {exactRupees} from '../../utils/rupees.ts'
import {productPath} from '../../utils/productPath.ts'

// phones only , the price and add to cart stay at the bottom of the screen while the page scrolls
export function BuyBar({item , productExtra , quantity} : BuyBarProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const auth = useSelector((state:RootState)=>state.auth);
    const cart = useSelector((state:RootState)=>state.cart.items);
    const isInCart = cart.some((cartEntry)=>cartEntry.productId===item._id);
    const discount = item.discount ?? 0;
    const actualPrice = Math.round(item.price * (100 - discount) / 100);
    // the stock is 0 until the details arrive , so sold out waits for them
    const isLoaded = productExtra.sku!=='' || productExtra.description!=='';
    const isSoldOut = isLoaded && productExtra.stock===0;

    // buy now orders only this product , the cart is left as it is
    function handleBuyNow(){
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login' , {state:{from:productPath(item._id , item.slug)}});
            return;
        }
        navigate(`/checkout?buy=${item._id}&qty=${quantity}`);
    }

    // the same amount as the quantity picker above
    function handleAdd(){
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login');
            return;
        }
        dispatch(addToCart({productId:item._id , quantity , token:auth.accessToken}));
    }

    return(
        <div className="buy-bar buy-bar-tablet">
            <div className="flex flex-col overflow-hidden">
                <p className="product-price">₹{exactRupees(actualPrice)}</p>
                {discount > 0 && <p className="price-was">₹{exactRupees(item.price)}</p>}
            </div>
            {isSoldOut ?
                <NotifyMeButton productId={item._id} className="max-sm:w-[55%]"></NotifyMeButton> :

                <div className="flex gap-[8px] max-sm:w-[68%]">
                    {isInCart ?
                        <Link to='/cart' className="btn-outline btn-outline-md max-sm:w-[50%]">Go to Cart</Link>
                        : <Button onClick={handleAdd} label="Add to Cart" className="max-sm:w-[50%]"></Button>
                    }
                    <Button onClick={handleBuyNow} isDisabled={!isLoaded} label="Buy Now" variant="btn-outline btn-outline-md" className="max-sm:w-[50%] disabled:opacity-40"></Button>
                </div>
            }
        </div>
    )
}
