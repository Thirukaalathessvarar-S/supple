import {useState , useEffect , useRef} from 'react'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import {fetchUnreadCount , fetchLatestNotifications} from '../../store/asyncThunk/notificationThunk.ts'
import {notificationTime} from '../../utils/notificationTime.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {Button} from './Button.tsx'

export function NotificationBell(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {latest , unread , latestLoading , arrivals} = useSelector((state:RootState)=>state.notification);
    const [isOpen , setOpen] = useState<boolean>(false);
    const bellRef = useRef<HTMLDivElement | null>(null);

    // the count once , after that the stream in AdminHeader keeps it
    useEffect(()=>{
        dispatch(fetchUnreadCount(auth.accessToken ?? ''));
    },[])

    // an open panel shows a new notification as soon as the stream brings it
    useEffect(()=>{
        if(isOpen){
            dispatch(fetchLatestNotifications(auth.accessToken ?? ''));
        }
    },[arrivals])

    useEffect(()=>{
        if(!isOpen){
            return;
        }
        function handleOutside(event:MouseEvent){
            if(!bellRef.current?.contains(event.target as Node)){
                setOpen(false);
            }
        }
        function handleEscape(event:KeyboardEvent){
            if(event.key==='Escape'){
                setOpen(false);
            }
        }
        document.addEventListener('mousedown' , handleOutside);
        document.addEventListener('keydown' , handleEscape);
        return ()=>{
            document.removeEventListener('mousedown' , handleOutside);
            document.removeEventListener('keydown' , handleEscape);
        };
    },[isOpen])

    function handleBell(){
        if(!isOpen){
            dispatch(fetchLatestNotifications(auth.accessToken ?? ''));
        }
        setOpen(prev=>!prev);
    }

    function handleViewMore(){
        setOpen(false);
        navigate('/admin/notification');
    }

    return(
        <>
            <div ref={bellRef} className="relative">
                <Button onClick={handleBell} title="Notifications" icon="fa-solid fa-bell" variant="btn-icon" className="ink-color relative">{unread > 0 && <span className="notify-dot"></span>}</Button>

                {isOpen &&
                    <div className="notify-panel">
                        <div className="py-[14px] px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                            <p className="card-title">Notifications</p>
                        </div>

                        {latestLoading && latest.length===0 ?
                            <p className="text-muted-sm py-[20px] px-[16px]">Loading notifications</p> :

                            latest.length===0 ?
                            <div className="flex flex-col items-center gap-[8px] py-[28px] px-[16px] text-center">
                                <i className="fa-regular fa-bell-slash text-[length:28px] text-[var(--muted-soft)]"></i>
                                <p className="label">No notifications yet</p>
                            </div> :

                            <div className="flex flex-col">
                                {latest.map((note)=>(
                                    <div key={note._id} className={`flex items-start gap-[12px] py-[14px] px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)] ${note.read ? '' : 'bg-[var(--tint)]'}`}>
                                        <span className="shrink-0 p-[10px] rounded-full bg-[var(--bg-soft)] text-[var(--muted)]"><i className={`fa-solid ${note.type==='order' ? 'fa-receipt' : 'fa-star'} fa-fw`}></i></span>
                                        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                                            <p className="label break-words">{note.message}</p>
                                            <p className="text-muted-sm">{notificationTime(note.createdAt)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        }

                        <div className="p-[12px] flex justify-end">
                            <Button onClick={handleViewMore} label="View more"></Button>
                        </div>
                    </div>
                }
            </div>
        </>
    )
}
