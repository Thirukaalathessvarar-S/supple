import {useDispatch , useSelector} from 'react-redux'
import {useNavigate , useLocation} from 'react-router'
import toast from 'react-hot-toast'
import type {AppDispatch , RootState} from '../store/store.ts'
import {addToCart} from '../store/asyncThunk/cartThunk.ts'
import {setPendingAdd} from '../store/slice/cart/cartSlice.ts'
import {LOGIN_REQUIRED_MESSAGE} from '../constants/messages.ts'

// every add to cart button calls this , signed out it remembers the item and the page , login adds it and comes back
export default function useAddToCart(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {pathname , search} = useLocation();
    const token = useSelector((state:RootState)=>state.auth.accessToken);

    function addItem(productId:string , quantity:number){
        if(!token){
            dispatch(setPendingAdd({productId , quantity}));
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login' , {state:{from:pathname + search}});
            return;
        }
        dispatch(addToCart({productId , quantity , token}));
    }

    return addItem;
}
