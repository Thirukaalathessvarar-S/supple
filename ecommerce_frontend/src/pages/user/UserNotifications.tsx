import {useState , useEffect , useRef} from 'react'
import {Link} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import {fetchShopperNotifications , readShopperNotifications , clearAllShopperNotifications} from '../../store/asyncThunk/shopperNotificationThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {Button} from '../../components/common/Button.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {NotificationRow} from './NotificationRow.tsx'

export function UserNotifications(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const {items:notifications , unread , total , hasMore , loading , error , reconnects} = useSelector((state:RootState)=>state.shopperNotification);
    const openedReconnects = useRef<number>(reconnects);
    const [isClear , setClear] = useState<boolean>(false);

    useEffect(()=>{
        const request = dispatch(fetchShopperNotifications({skip:0 , token:auth.accessToken ?? ''}));
        return ()=>request.abort();
    },[])

    // the stream came back after a drop , what was sent meanwhile is in the list from the newest again
    useEffect(()=>{
        if(reconnects===openedReconnects.current){
            return;
        }
        dispatch(fetchShopperNotifications({skip:0 , token:auth.accessToken ?? ''}));
    },[reconnects])

    // one that arrives while the tab is open is already seen
    useEffect(()=>{
        if(unread > 0 && !loading){
            dispatch(readShopperNotifications(auth.accessToken ?? ''));
        }
    },[unread])

    function handleLoadMore(){
        dispatch(fetchShopperNotifications({skip:notifications.length , token:auth.accessToken ?? ''}));
    }

    return(
        <div className="card overflow-hidden">
            <div className="card-head">
                <div>
                    <h3 className="panel-title">Notifications</h3>
                    <p className="row-meta mt-[2px]">{total} {total===1 ? 'notification' : 'notifications'}</p>
                </div>
                {notifications.length > 0 && <Button onClick={()=>setClear(true)} icon="fa-solid fa-trash" label="Clear all" variant="profile-edit"></Button>}
            </div>

            {error!=='' && <p className="red-text py-[16px] px-[24px]">notifications could not load , try again later</p>}

            {loading && notifications.length===0 ?
                <p className="row-meta py-[24px] px-[24px]">Loading your notifications...</p> :

                notifications.length===0 ?
                <div className="flex flex-col items-center gap-[8px] py-[30px] px-[24px] text-center">
                    <i className="fa-regular fa-bell-slash text-[32px] text-[var(--muted-soft)]"></i>
                    <p className="label">No notifications yet</p>
                    <p className="text-muted-sm">We will tell you here when a wishlist product is back in stock</p>
                    <Link to="/" className="btn-outline mt-[8px]">Continue shopping</Link>
                </div> :

                <div className="flex flex-col">
                    {notifications.map((note)=>(
                        <NotificationRow key={note._id} note={note}></NotificationRow>
                    ))}
                </div>
            }

            {notifications.length > 0 &&
                <div className="flex flex-wrap justify-between items-center gap-[12px] py-[16px] px-[24px] max-sm:px-[16px] border-solid border-t-[1px] border-[var(--line)]">
                    <p className="text-muted-sm">Showing {notifications.length} of {total}</p>
                    {hasMore && <Button onClick={handleLoadMore} isDisabled={loading} label={loading ? 'Loading…' : 'Load more'} variant="btn-outline" className="gap-[8px] disabled:opacity-40"></Button>}
                </div>
            }

            {isClear && <ConfirmModal icon="fa-trash" title="Clear all notifications?" text="Every notification is removed from this list. Your orders and wishlist stay as they are." label="Clear all" variant="btn-danger" action={()=>dispatch(clearAllShopperNotifications(auth.accessToken ?? ''))} onClose={()=>setClear(false)}></ConfirmModal>}
        </div>
    )
}
