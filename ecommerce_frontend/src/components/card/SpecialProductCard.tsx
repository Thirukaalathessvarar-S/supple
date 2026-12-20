import type {SpecialProductCardProps} from '../../interfaces/types.ts'
import {Link , useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store'
import {addToCart} from '../../store/asyncThunk/cartThunk.ts'
import toast from 'react-hot-toast'
import {cardImage} from '../../utils/cardImage.ts'
import {WishlistButton} from '../button/WishlistButton.tsx'
import {NotifyMeButton} from '../button/NotifyMeButton.tsx'
import {Button} from '../common/Button.tsx'
import {Stars} from '../common/Stars.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'
import {exactRupees} from '../../utils/rupees.ts'
import {productPath} from '../../utils/productPath.ts'

export function SpecialProductCard({_id , slug , title , price , category , rating , images , discount , stock , reviews , aos , isRating = true , isWishlist = false} : SpecialProductCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const auth = useSelector((state:RootState)=>state.auth);
    const cart = useSelector((state:RootState)=>state.cart.items);
    // a product saved without a discount has none , so it counts as 0
    const discountPercent = discount ?? 0;
    // whole rupees , the same rounding the server uses
    const actualPrice = Math.round(price * (100 - discountPercent) / 100);

    // item exist , button follows the cart so it changes right after the click
    const buttonState = cart.some((item)=>item.productId===_id);
    // only a list that sends stock can say it is sold out
    const isSoldOut = stock===0;

    function handleLink(){
        if(buttonState){
            return;
        }
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login');
            return;
        }
        dispatch(addToCart({productId:_id , quantity:1 , token:auth.accessToken}));
    }

    // a link may not hold another link or a button , so only the image and the title open the product
    return(
        <div data-aos={aos} data-aos-offset={200} data-aos-duration={1000} data-aos-once={true} className="special-card">
            {/* a square box inside the card so every card keeps one shape whatever the picture , even a broken one */}
            <div className="product-card-media">
                <Link to={productPath(_id , slug)}><img className="w-full h-full object-cover" src={cardImage(images?.[0])} alt={title}></img></Link>
                {isWishlist && isSoldOut && <span className="sold-out-tag">Out of stock</span>}
            </div>
            <div className="flex flex-col gap-[8px] px-[8px] max-sm:px-[4px]">
                <div>
                    <p className={`product-card-title ${isWishlist ? 'line-clamp-2' : 'line-clamp-1'}`} title={title}><Link to={productPath(_id , slug)}>{title}</Link></p>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-[8px] gap-y-[4px]">
                    {/* a saved product that is gone shows its price greyed , with no discount to tempt */}
                    <p className={isWishlist && isSoldOut ? 'card-price card-price-sold-out' : 'card-price'}>₹{exactRupees(actualPrice)}</p>
                    {discountPercent > 0 && !(isWishlist && isSoldOut) &&
                        <p className="price-was">₹{exactRupees(price)} <span className="ms-[5px] inline-block text-[var(--tertiary)] text-[length:var(--price-off-size)] leading-[calc(var(--price-off-size)+4px)] font-bold font-satoshi">({Math.round(discountPercent)}% off)</span></p>
                    }
                </div>
                {isRating && <div className="flex items-center gap-[6px]"><Stars rating={rating}></Stars><span className="text-muted-sm" title="Reviews">({reviews?.length ?? 0})</span></div>}
            </div>

            {/* the heart on the left , the cart action on the right , narrow cards show the short label */}
            <div className="product-card-foot">
                <WishlistButton productId={_id} label={isWishlist ? 'Remove' : undefined} variant={isWishlist ? 'wishlist-btn wishlist-btn-label' : 'wishlist-btn'}></WishlistButton>
                {isWishlist && isSoldOut ?
                    <span className="flex flex-wrap items-center gap-[8px]">
                        {category && <Link to={`/special/${encodeURIComponent(category.name.toLowerCase())}`} className="panel-link">See similar</Link>}
                        <NotifyMeButton productId={_id} variant="btn-outline" className="product-card-btn whitespace-nowrap"></NotifyMeButton>
                    </span>

                    : isWishlist ?
                    (buttonState ? <Link to="/cart" className="btn-outline product-card-btn whitespace-nowrap">Go to Cart</Link> : <Button onClick={handleLink} icon="fa-solid fa-cart-shopping" title="Add to Cart" label="Add to Cart" className="product-card-btn gap-[6px] whitespace-nowrap"></Button>)

                    : isSoldOut ?
                    <NotifyMeButton productId={_id} variant="btn-outline" className="product-card-btn whitespace-nowrap"></NotifyMeButton>

                    : buttonState ?
                    <Link to="/cart" className="btn-outline product-card-btn whitespace-nowrap"><span className="max-lg:hidden max-sm:inline">Go to Cart</span><span className="hidden max-lg:inline max-sm:hidden">Cart</span></Link>

                    : <Button onClick={handleLink} icon="fa-solid fa-cart-shopping" title="Add to Cart" className="product-card-btn gap-[6px] whitespace-nowrap"><span className="max-lg:hidden max-sm:inline">Add to Cart</span><span className="hidden max-lg:inline max-sm:hidden">Add</span></Button>
                }
            </div>
        </div>
    )
}
