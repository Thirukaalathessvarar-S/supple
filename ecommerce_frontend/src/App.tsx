import {useEffect} from 'react'
import {Routes , Route , Navigate , useLocation} from 'react-router'
import {Toaster} from 'react-hot-toast'
import AOS from 'aos'
import {AppLayout} from './layout/AppLayout.tsx'
import {ProtectedRoute} from './utils/ProtectedRoute.tsx'
import {UserRoute} from './utils/UserRoute.tsx'
import {Home} from './pages/home/Home.tsx'
import {ProductPage} from './pages/product/ProductPage.tsx'
import {Cart} from './pages/cart/Cart.tsx'
import {Login} from './pages/login/Login.tsx'
import {ForgotPassword} from './pages/login/ForgotPassword.tsx'
import {ResetPassword} from './pages/login/ResetPassword.tsx'
import {User} from './pages/user/User.tsx'
import {Order} from './pages/order/Order.tsx'
import {CheckOutNew} from './pages/checkout/CheckoutNew.tsx'
import {Special} from './pages/special/Special.tsx'
import {SampleImage} from './pages/SampleImage.tsx'
import {NotFound} from './pages/NotFound.tsx'
import {HelpPage} from './pages/help/HelpPage.tsx'
import {AdminLogin} from './pages/admin/AdminLogin.tsx'
import {AdminDashBoard} from './pages/admin/AdminDashBoard.tsx'
import {AdminProducts} from './pages/admin/products/AdminProducts.tsx'
import {AdminCategories} from './pages/admin/AdminCategories.tsx'
import {AdminReviews} from './pages/admin/AdminReviews.tsx'
import {AdminTestimonials} from './pages/admin/AdminTestimonials.tsx'
import {AdminReturns} from './pages/admin/AdminReturns.tsx'
import {AdminOrders} from './pages/admin/AdminOrders.tsx'
import {AdminPromos} from './pages/admin/promos/AdminPromos.tsx'
import {AdminCustomers} from './pages/admin/customers/AdminCustomers.tsx'
import {AdminBanner} from './pages/admin/AdminBanner.tsx'
import {AdminSettings} from './pages/admin/AdminSettings.tsx'
import {AdminSale} from './pages/admin/sale/AdminSale.tsx'
import {AdminShowcase} from './pages/admin/showcase/AdminShowcase.tsx'
import {AdminNotifications} from './pages/admin/AdminNotifications.tsx'

function ScrollToTop(){
    const {pathname , hash} = useLocation();

    useEffect(()=>{
        if(hash===''){
            window.scrollTo(0 , 0);
        }
    },[pathname])

    return null;
}

function App(){
    const {pathname} = useLocation();

    // aos starts once for the whole app
    useEffect(()=>{
        AOS.init();
    },[])

    // a new page brings new data-aos elements , so aos measures them again
    useEffect(()=>{
        AOS.refresh();
    },[pathname])

    return(
        <>
            <ScrollToTop></ScrollToTop>
            {/* toast.error is for a failed action , a plain toast() is a notice and gets the info icon */}
            <Toaster position="top-center" toastOptions={{blank:{icon:<i className="fa-solid fa-circle-info text-[color:var(--ink)]"></i>}}}></Toaster>
            <Routes>
                <Route element={<AppLayout/>}>
                    <Route path="/" element={<Home/>}></Route>
                    <Route path="/product/:id" element={<ProductPage/>}></Route>
                    <Route path="/login" element={<Login/>}></Route>
                    {/* sign up has its own address , the login page opens on its sign up tab */}
                    <Route path="/signup" element={<Login/>}></Route>
                    <Route path="/register" element={<Navigate to='/signup' replace/>}></Route>
                    <Route path="/forgot-password" element={<ForgotPassword/>}></Route>
                    <Route path="/help/:page" element={<HelpPage/>}></Route>
                    <Route path="/reset-password" element={<ResetPassword/>}></Route>
                    <Route element={<UserRoute/>}>
                        <Route path="/user" element={<User/>}></Route>
                        <Route path="/cart" element={<Cart/>}></Route>
                        <Route path="/order" element={<Order/>}></Route>
                        <Route path="/checkout" element={<CheckOutNew/>}></Route>
                        {/* the wishlist lives in the account page now , old links still land on it */}
                        <Route path="/wishlist" element={<Navigate to='/user?tab=wishlist' replace/>}></Route>
                    </Route>
                    <Route path="/special/:category" element={<Special/>}></Route>
                    <Route path="/sample-image/:id" element={<SampleImage/>}></Route>
                    {/* * matches every url no other route took , so a wrong link shows the 404 page */}
                    <Route path="*" element={<NotFound/>}></Route>
                </Route>

                <Route path="/admin/login" element={<AdminLogin/>}></Route>
                
                <Route element={<ProtectedRoute/>}>
                    {/* /admin alone opens the dashboard , ProtectedRoute sends a non admin to /admin/login first */}
                    <Route path="/admin" element={<Navigate to='/admin/dashboard' replace></Navigate>}></Route>
                    <Route path="/admin/dashboard" element={<AdminDashBoard/>}></Route>
                    <Route path="/admin/products" element={<AdminProducts/>}></Route>
                    <Route path="/admin/categories" element={<AdminCategories/>}></Route>
                    <Route path="/admin/reviews" element={<AdminReviews/>}></Route>
                    <Route path="/admin/testimonials" element={<AdminTestimonials/>}></Route>
                    <Route path="/admin/returns" element={<AdminReturns/>}></Route>
                    <Route path="/admin/orders" element={<AdminOrders/>}></Route>
                    <Route path="/admin/promos" element={<AdminPromos/>}></Route>
                    <Route path="/admin/customers" element={<AdminCustomers/>}></Route>
                    <Route path="/admin/notification" element={<AdminNotifications/>}></Route>
                    <Route path="/admin/banner" element={<AdminBanner/>}></Route>
                    <Route path="/admin/sale" element={<AdminSale/>}></Route>
                    <Route path="/admin/showcase" element={<AdminShowcase/>}></Route>
                    <Route path="/admin/settings" element={<AdminSettings/>}></Route>
                </Route>
            </Routes>
        </>
    )
}

export default App
