import {useState} from 'react'
import {NavLink , useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import toast from 'react-hot-toast'
import {Logo} from '../common/Logo.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import {clearAdmin} from '../../store/slice/adminAuth/adminAuthSlice.ts'
import {logoutUser} from '../../store/asyncThunk/authThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {Button} from '../common/Button.tsx'

export function AdminSidebar(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const [isOpen , setOpen] = useState<boolean>(false);
    const [isLogout , setLogout] = useState<boolean>(false);

    function handleLogout(){
        // the server forgets the refresh token , the local sign out happens even if this call fails
        if(auth.refreshToken){
            dispatch(logoutUser(auth.refreshToken));
        }
        dispatch(clearAdmin());
        toast.success('logged out');
        navigate('/admin/login');
    }

    return(
        <>
            <aside id="admin-sidebar" className="relative z-[2] w-[240px] max-lg:w-[100%] shrink-0 bg-[#111111]">
                {/* the slide in sits on this block , an animated parent would stop it staying fixed */}
                <div data-aos="fade-right" data-aos-once={true} className="admin-sidebar-fixed">

                    <div className="flex justify-between items-center px-[12px] max-lg:px-[0px]">
                        <Logo color="white-text" isAdmin={true}></Logo>
                        <div className="flex items-center gap-[4px]">
                            <Button aos="fade-left" onClick={()=>setOpen(prev=>!prev)} title="Menu" icon={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-bars'}`} variant="btn-icon" className="white-text hidden max-lg:block"></Button>
                        </div>
                    </div>

                    <nav className={`flex flex-col gap-[4px] ${isOpen ? '' : 'max-lg:hidden'}`}>
                        <p className="eyebrow muted-soft mb-[8px] px-[12px]">Menu</p>
                        <NavLink to="/admin/dashboard" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-table-cells-large fa-fw"></i>Dashboard</NavLink>

                        <NavLink to="/admin/products" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-box fa-fw"></i>Products</NavLink>
                    
                        <NavLink to="/admin/categories" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-shapes fa-fw"></i>Categories</NavLink>

                        <NavLink to="/admin/reviews" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-star fa-fw"></i>Reviews</NavLink>

                        <NavLink to="/admin/testimonials" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-quote-left fa-fw"></i>Testimonials</NavLink>

                        <NavLink to="/admin/orders" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-receipt fa-fw"></i>Orders</NavLink>

                        <NavLink to="/admin/customers" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-users fa-fw"></i>Customers</NavLink>

                        <NavLink to="/admin/returns" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-rotate-left fa-fw"></i>Returns</NavLink>

                        <NavLink to="/admin/promos" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-ticket fa-fw"></i>Promo codes</NavLink>

                        <NavLink to="/admin/notification" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-bell fa-fw"></i>Notifications</NavLink>

                        <NavLink to="/admin/banner" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-image fa-fw"></i>Banner</NavLink>

                        <NavLink to="/admin/sale" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-tags fa-fw"></i>Sale</NavLink>

                        <NavLink to="/admin/showcase" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-table-cells-large fa-fw"></i>Showcase</NavLink>

                        <NavLink to="/admin/settings" onClick={()=>setOpen(false)} className={({isActive})=>isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}><i className="fa-solid fa-gear fa-fw"></i>Settings</NavLink>
                    </nav>

                    <div className={` ${isOpen ? '' : 'max-lg:hidden'}`}>
                        <Button onClick={()=>setLogout(true)} icon="fa-solid fa-arrow-right-from-bracket fa-fw" label="Log out" variant="sidebar-link" className="w-[100%]"></Button>
                    </div>
                </div>
            </aside>

            {isLogout && <ConfirmModal icon="fa-arrow-right-from-bracket" title="Log out?" text="You will need to sign in again to manage the store." label="Log out" variant="btn-danger" action={handleLogout} onClose={()=>setLogout(false)}></ConfirmModal>}
        </>
    )
}
