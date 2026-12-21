import {useNavigate , useLocation} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import toast from 'react-hot-toast'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addStockAlert , removeStockAlert} from '../../store/asyncThunk/stockAlertThunk.ts'
import type {NotifyMeButtonProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'

// shown instead of add to cart on an out of stock product , a second tap cancels the alert
export function NotifyMeButton({productId , variant = 'btn' , className = '' , isCard = false} : NotifyMeButtonProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {pathname , search} = useLocation();
    const auth = useSelector((state:RootState)=>state.auth);
    const {productIds , savingId} = useSelector((state:RootState)=>state.stockAlert);
    const isWaiting = productIds.includes(productId);

    function handleNotify(){
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login' , {state:{from:pathname + search}});      // login sends the user back here
            return;
        }
        const query = {productId , token:auth.accessToken};
        dispatch(isWaiting ? removeStockAlert(query) : addStockAlert(query));
    }

    return(
        <>
            <Button onClick={handleNotify} isDisabled={savingId===productId} title={isWaiting ? 'Tap to stop the alert' : 'Tell me when it is back'} icon={`${isWaiting ? 'fa-solid fa-bell' : 'fa-regular fa-bell'}`} label={isCard ? undefined : isWaiting ? "We'll notify you" : 'Notify me'} variant={variant} className={`gap-[6px] ${className}`}>{isCard && <><span className="max-[460px]:hidden">{isWaiting ? "We'll notify you" : 'Notify me'}</span><span className="hidden max-[460px]:inline">{isWaiting ? 'Notified' : 'Notify'}</span></>}</Button>
        </>
    )
}
