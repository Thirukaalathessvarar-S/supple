import {useEffect , useRef} from 'react'
import {Link} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import {fetchNotifications} from '../../store/asyncThunk/notificationThunk.ts'
import {notificationTime} from '../../utils/notificationTime.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {notificationTypes} from '../../constants/notificationTypes.ts'
import {Button} from '../../components/common/Button.tsx'

function NotificationRowSkeleton(){
    return(
        <>
            <div className="product-row animate-pulse">
                <div className="w-[16%] max-sm:hidden"><div className="w-[70%] py-[10px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                    <div className="w-[85%] py-[8px] rounded-full bg-[var(--tint)]"></div>
                    <div className="w-[40%] py-[6px] rounded-full bg-[var(--tint)]"></div>
                </div>
                <div className="w-[18%] max-md:hidden"><div className="w-[70%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="w-[10%] max-md:w-[14%] max-sm:hidden"><div className="w-[80%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="w-[10%] max-md:w-[14%] max-sm:w-[20%]"><div className="w-[60%] ms-auto py-[8px] rounded-full bg-[var(--tint)]"></div></div>
            </div>
        </>
    )
}

export function AdminNotifications(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {items:notifications , unread , total , hasMore , loading , error , arrivals} = useSelector((state:RootState)=>state.notification);
    const openedArrivals = useRef<number>(arrivals);

    useEffect(()=>{
        dispatch(fetchNotifications({skip:0 , token:auth.accessToken ?? ''}));
    },[])

    // the admin stream brought something new , so the list starts again from the newest
    useEffect(()=>{
        if(arrivals===openedArrivals.current){
            return;
        }
        dispatch(fetchNotifications({skip:0 , token:auth.accessToken ?? ''}));
    },[arrivals])

    function handleLoadMore(){
        dispatch(fetchNotifications({skip:notifications.length , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <AdminPageHeader crumb="Notifications" title="Notifications" subtitle="New orders and reviews from your shoppers, newest first."></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">notifications could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-notifications" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="w-[16%] max-sm:hidden">Type</span>
                        <span className="flex-1 min-w-0">Message</span>
                        <span className="w-[18%] max-md:hidden">Time</span>
                        <span className="w-[10%] max-md:w-[14%] max-sm:hidden">Status</span>
                        <span className="w-[10%] max-md:w-[14%] max-sm:w-[20%]">Action</span>
                    </div>

                    {loading && notifications.length===0 ?
                        Array.from({length:5}).map((_ , i)=>(<NotificationRowSkeleton key={i}></NotificationRowSkeleton>)) :

                        notifications.length===0 ?
                        <div className="flex flex-col items-center gap-[8px] py-[40px] px-[24px] text-center">
                            <i className="fa-regular fa-bell-slash text-[length:32px] text-[var(--muted-soft)]"></i>
                            <p className="label">No notifications yet</p>
                            <p className="text-muted-sm">New orders , reviews and returns show up here</p>
                        </div> :

                        notifications.map((note)=>(
                            <div key={note._id} className={`product-row ${note.read ? '' : 'bg-[var(--tint)]'}`}>
                                <div className="w-[16%] max-sm:hidden flex items-center gap-[8px]">
                                    <i className={`fa-solid ${notificationTypes[note.type].icon} fa-fw muted-color`}></i>
                                    <span className={notificationTypes[note.type].badge}>{notificationTypes[note.type].label}</span>
                                </div>
                                <div className="flex-1 min-w-0 flex items-start gap-[10px]">
                                    <span className="hidden max-sm:inline-block pt-[2px] muted-color"><i className={`fa-solid ${notificationTypes[note.type].icon} fa-fw`}></i></span>
                                    <div className="flex flex-col gap-[4px] min-w-0">
                                        <p className="label break-words">{note.message}</p>
                                        <p className="text-muted-sm hidden max-md:block">{notificationTime(note.createdAt)}</p>
                                    </div>
                                </div>
                                <span className="text-muted-sm w-[18%] max-md:hidden">{notificationTime(note.createdAt)}</span>
                                <div className="w-[10%] max-md:w-[14%] max-sm:hidden">
                                    {note.read ? <span className="badge bg-[var(--bg-soft)] text-[var(--muted)]">Read</span> : <span className="badge-danger">New</span>}
                                </div>
                                <div className="w-[10%] max-md:w-[14%] max-sm:w-[20%] flex justify-start">
                                    <Link to={notificationTypes[note.type].to} className="group"><span className="panel-link-action">View</span></Link>
                                </div>
                            </div>
                        ))
                    }
                </div>

                <div className="flex flex-wrap justify-between items-center gap-[12px] py-[16px] px-[24px] max-sm:px-[16px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
                    <p className="text-muted-sm">Showing {notifications.length} of {total} · {unread} unread</p>
                    {hasMore && <Button onClick={handleLoadMore} isDisabled={loading} label={loading ? 'Loading…' : 'Load more'} variant="btn-outline" className="gap-[8px] disabled:opacity-40"></Button>}
                </div>
            </section>
        </>
    )
}
