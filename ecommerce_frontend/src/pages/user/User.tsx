import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useNavigate , useSearchParams} from 'react-router'
import toast from 'react-hot-toast'
import {clearUser} from '../../store/slice/auth/authSlice.ts'
import {clearAdmin} from '../../store/slice/adminAuth/adminAuthSlice.ts'
import {logoutUser} from '../../store/asyncThunk/authThunk.ts'
import {fetchAddresses} from '../../store/asyncThunk/addressThunk.ts'
import {fetchOrders , fetchPoints} from '../../store/asyncThunk/orderThunk.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {UserTab} from '../../interfaces/types.ts'
import {accountTabs} from '../../constants/accountTabs.ts'
import {UserSidebar} from './UserSidebar.tsx'
import {UserDashboard} from './UserDashboard.tsx'
import {UserOrders} from './UserOrders.tsx'
import {UserWishlist} from './UserWishlist.tsx'
import {UserNotifications} from './UserNotifications.tsx'
import {UserAddresses} from './UserAddresses.tsx'
import {UserProfile} from './UserProfile.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'

export function User(){
    usePageTitle('My account');
    const user = useSelector((state:RootState)=>state.auth);
    const admin = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const [searchParams , setSearchParams] = useSearchParams();
    const [isLogout , setLogout] = useState<boolean>(false);
    const [isLeaving , setLeaving] = useState<boolean>(false);
    const [isDeleted , setDeleted] = useState<boolean>(false);

    // the open tab lives in the url , so /user?tab=wishlist links straight to it and back works between tabs
    const activeTab = accountTabs.find((item)=>item.tab===searchParams.get('tab'))?.tab ?? 'dashboard';

    function setTab(tab:UserTab){
        setSearchParams(tab==='dashboard' ? {} : {tab});
    }

    // the dashboard counts need both lists , the header already loads the cart and wishlist
    useEffect(()=>{
        const addressRequest = dispatch(fetchAddresses(user.accessToken ?? ''));
        const orderRequest = dispatch(fetchOrders(user.accessToken ?? ''));
        const pointsRequest = dispatch(fetchPoints(user.accessToken ?? ''));
        return ()=>{
            pointsRequest.abort();
            addressRequest.abort();
            orderRequest.abort();
        };
    },[])

    useEffect(()=>{
        if(!isLeaving){
            return;
        }
        return ()=>{
            dispatch(clearUser());      // store.subscribe saves the empty user , so the session is gone from localStorage too
            // a deleted account already had its own toast
            if(!isDeleted){
                toast.success('Logged out');
            }
        }
    } , [isLeaving])

    function handleLogout(){
        // the server forgets the refresh token , the local sign out happens even if this call fails
        if(user.refreshToken){
            dispatch(logoutUser(user.refreshToken));
        }
        // the admin panel keeps its own session in this browser , it ends here too
        if(admin.refreshToken){
            dispatch(logoutUser(admin.refreshToken));
        }
        dispatch(clearAdmin());
        setLeaving(true);
        navigate('/');
    }

    // the server already removed the account and its sessions , only the local sign out is left
    function handleDeleted(){
        dispatch(clearAdmin());
        setDeleted(true);
        setLeaving(true);
        navigate('/');
    }

    return(
        <>
            <section id="user" className="account-page bg-[var(--bg-soft)] pt-[48px] pb-[90px] max-md:pt-[32px] max-md:pb-[60px]">
                <div className="container">
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="account-wrap flex flex-col items-center gap-[6px] mb-[32px] max-md:mb-[24px] text-center">
                        <h1 className="serif-title">My Account</h1>
                        <p className="row-meta">Welcome back, <span className="font-semibold text-[color:var(--ink)]">{user.username || 'there'}</span></p>
                        {/* the tab row hides logout on tablets and phones , so it sits under the welcome line on every tab */}
                        <Button onClick={()=>setLogout(true)} icon="fa-solid fa-right-from-bracket" label="Logout" variant="profile-edit profile-edit-danger profile-logout"></Button>
                    </div>

                    <div className="account-wrap flex items-start gap-[24px] max-lg:gap-[20px] max-md:flex-col">
                        <UserSidebar active={activeTab} onSelect={setTab} onLogout={()=>setLogout(true)}></UserSidebar>

                        <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex-1 max-md:w-[100%]">
                            {activeTab==='dashboard' && <UserDashboard onSelect={setTab}></UserDashboard>}
                            {activeTab==='orders' && <UserOrders></UserOrders>}
                            {activeTab==='wishlist' && <UserWishlist></UserWishlist>}
                            {activeTab==='notification' && <UserNotifications></UserNotifications>}
                            {activeTab==='addresses' && <UserAddresses></UserAddresses>}
                            {activeTab==='profile' && <UserProfile onDeleted={handleDeleted}></UserProfile>}
                        </div>
                    </div>
                </div>
            </section>

            {isLogout && <ConfirmModal icon="fa-right-from-bracket" title="Log out?" text="You will need to sign in again to see your cart and orders." label="Log out" variant="btn-danger" action={handleLogout} onClose={()=>setLogout(false)}></ConfirmModal>}
        </>
    )
}
