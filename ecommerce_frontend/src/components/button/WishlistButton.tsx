import {useNavigate , useLocation} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import toast from 'react-hot-toast'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addToWishlist , removeFromWishlist} from '../../store/asyncThunk/wishlistThunk.ts'
import {setPendingWishlist} from '../../store/slice/wishlist/wishlistSlice.ts'
import type {WishlistButtonProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'

export function WishlistButton({productId , variant = 'wishlist-btn' , label} : WishlistButtonProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {pathname , search} = useLocation();
    const auth = useSelector((state:RootState)=>state.auth);
    const {items , savingId} = useSelector((state:RootState)=>state.wishlist);
    const isSaved = items.some((product)=>product._id===productId);

    function handleWishlist(){
        // the heart sits inside the card link , so the click must not open the product
        // signed out , the product is remembered and saved right after login
        if(!auth.accessToken){
            dispatch(setPendingWishlist(productId));
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login' , {state:{from:pathname + search}});      // login sends the user back here
            return;
        }
        const query = {productId , token:auth.accessToken};
        dispatch(isSaved ? removeFromWishlist(query) : addToWishlist(query));
    }

    return(
        <>
            <Button onClick={(event)=>{event.preventDefault();event.stopPropagation();handleWishlist()}} isDisabled={savingId===productId} title={isSaved ? 'Remove from wishlist' : 'Save to wishlist'} icon={`${isSaved ? 'fa-solid' : 'fa-regular'} fa-heart fa-fw`} label={label} variant={variant}></Button>
        </>
    )
}
