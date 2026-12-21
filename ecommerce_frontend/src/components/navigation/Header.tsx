import {Link , useLocation} from 'react-router'
import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store'
import lock from '../../assets/vector/lock.svg'
import {Logo} from '../common/Logo.tsx'
import {SearchBar} from '../common/SearchBar.tsx'
import {fetchCart} from '../../store/asyncThunk/cartThunk.ts'
import {clearCart} from '../../store/slice/cart/cartSlice.ts'
import {clearOrders} from '../../store/slice/order/orderSlice.ts'
import {clearAddresses} from '../../store/slice/address/addressSlice.ts'
import {fetchWishlist} from '../../store/asyncThunk/wishlistThunk.ts'
import {clearWishlist} from '../../store/slice/wishlist/wishlistSlice.ts'
import {fetchShopperUnreadCount} from '../../store/asyncThunk/shopperNotificationThunk.ts'
import {clearShopperNotifications} from '../../store/slice/shopperNotification/shopperNotificationSlice.ts'
import {fetchStockAlerts} from '../../store/asyncThunk/stockAlertThunk.ts'
import {clearStockAlerts} from '../../store/slice/stockAlert/stockAlertSlice.ts'
import {Button} from '../common/Button.tsx'
import useActiveSection from '../../hooks/UseActiveSection.ts'
import useShopperNotificationStream from '../../hooks/UseShopperNotificationStream.ts'

export function Header(){
    const {pathname} = useLocation();
    const isHome = pathname==='/';
    // checkout keeps only the logo , so nothing pulls the shopper back to browsing
    const isCheckout = pathname==='/checkout';
    // on home the link of the section on screen is active , other pages have none
    const activeSection = useActiveSection(isHome);
    const [isOpen,setOpen] = useState<boolean>(false);
    // the search box under the header , opened by the search icon on tablets and phones
    const [isSearchOpen,setSearchOpen] = useState<boolean>(false);
    const userName = useSelector((state:RootState)=>state.auth.username);
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    // pieces , not products , so it matches the cart page heading
    const cartCount = useSelector((state:RootState)=>state.cart.items.reduce((sum , cartItem)=>sum + cartItem.quantity , 0));
    const wishlistCount = useSelector((state:RootState)=>state.wishlist.items.length);
    const unreadCount = useSelector((state:RootState)=>state.shopperNotification.unread);
    useShopperNotificationStream(auth.accessToken ?? '');

    // the header is on every shop page , so it loads the cart and wishlist once a user signs in and empties them on sign out
    useEffect(()=>{
        if(!auth.accessToken){
            dispatch(clearCart());
            dispatch(clearWishlist());
            dispatch(clearOrders());
            dispatch(clearAddresses());
            dispatch(clearShopperNotifications());
            dispatch(clearStockAlerts());
            return;
        }
        const request = dispatch(fetchCart(auth.accessToken));
        const wishlistRequest = dispatch(fetchWishlist(auth.accessToken));
        const unreadRequest = dispatch(fetchShopperUnreadCount(auth.accessToken));
        const alertRequest = dispatch(fetchStockAlerts(auth.accessToken));
        return ()=>{
            request.abort();      // skip a stale response
            wishlistRequest.abort();
            unreadRequest.abort();
            alertRequest.abort();
        };
    },[auth.email])

    // the search box takes the focus as it opens , so typing starts at once
    useEffect(()=>{
        if(isSearchOpen){
            document.getElementById('search-panel')?.focus();
        }
    },[isSearchOpen])

    function handleBar(){
        setOpen(prev=>!prev);
        setSearchOpen(false);
    }

    function handleSearchToggle(){
        setOpen(false);
        setSearchOpen(prev=>!prev);
    }

    return(
        <>
        {/* aos sits on the header , not the inner div , so the menu button and the menu modal share one stacking context */}
        <header data-aos="fade-down" data-aos-once={true} className="sticky z-100 top-[0px] h-[84px] py-[10px] bg-[#000000]">

                {isCheckout &&
                    <div className="container flex gap-[20px] justify-between items-center">
                        <Logo isAdmin={false}></Logo>
                        <p className="checkout-secure"><img src={lock} alt="Lock" className="block w-[18px]"></img>Secure checkout</p>
                    </div>
                }

                <div className={isCheckout ? 'hidden' : 'container relative w-[min(1100px,calc(100vw-96px))] flex gap-[20px] justify-between items-center max-md:justify-start max-md:gap-[30px] max-md:h-[10vh]'}>
                    <Logo variant="logo-header" isAdmin={false}></Logo>

                    {/* search , on every page */}
                    <SearchBar id="search" variant="w-[20%] max-lg:hidden" errorVariant="search-error-float"></SearchBar>

                    <ul data-aos="fade-down" data-aos-once={true} className="flex gap-[32px] max-md:hidden items-center">
                        <Link to='/' className={`nav-link text-nowrap ${isHome && activeSection==='banner' ? 'nav-link-active' : ''}`}>Home</Link>
                        <Link to="/#product-listing" className={`nav-link text-nowrap ${isHome && activeSection==='product-listing' ? 'nav-link-active' : ''}`}>Explore</Link>
                        <Link to="/#special-category" className={`nav-link ${isHome && activeSection==='special-category' ? 'nav-link-active' : ''}`}>Trending</Link>
                    </ul>

                    <Button onClick={handleSearchToggle} title="Search" icon="fa-solid fa-magnifying-glass text-[length:18px]" variant="header-search-toggle"></Button>

                    {/* outline menu */}
                    <div className="outline flex gap-[15px] items-center search-pill header-pill">
                        { userName==='' ? 
                            <Link to='/login' onClick={()=>setOpen(false)} title="Login" className="flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10 group"><i className="fa-regular fa-user"></i></Link> :
                            <Link to='/user' onClick={()=>setOpen(false)} title="User" className="flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10"><i className="fa-regular fa-user"></i></Link>
                        }
                        <Link to='/user?tab=notification' onClick={()=>setOpen(false)} title="Notifications" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-regular fa-bell"></i>{unreadCount > 0 &&
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{unreadCount}</span>}
                        </Link>
                        <Link to='/user?tab=wishlist' onClick={()=>setOpen(false)} title="Wishlist" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-regular fa-heart"></i>{wishlistCount > 0 &&
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{wishlistCount}</span>}
                        </Link>
                        <Link to='/cart' onClick={()=>setOpen(false)} title="Cart" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-solid fa-cart-shopping"></i>{cartCount > 0 && 
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{cartCount}</span>}
                        </Link>
                    </div>

                    {/* the cart stays in the bar on phones , the rest of the icons are in the menu */}
                    <Link to='/cart' onClick={()=>{setOpen(false);setSearchOpen(false)}} title="Cart" className="header-cart-link">
                        <i className="fa-solid fa-cart-shopping text-[length:18px]"></i>{cartCount > 0 &&
                        <span className="absolute top-[-2px] right-[-6px] h-[18px] min-w-[18px] px-[4px] rounded-full bg-[var(--primary)] text-[color:var(--ink)] text-[length:11px] leading-none font-bold flex items-center justify-center">{cartCount}</span>}
                    </Link>

                    <Button aos="fade-left" onClick={handleBar} title="Menu" icon={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-bars'} text-[length:20px] text-[var(--primary)]`} variant="menu-toggle"></Button>
                </div>

                {isSearchOpen &&
                    <div className="header-search-panel">
                        <div className="container">
                            <SearchBar id="search-panel" variant="w-[100%]" errorVariant="mt-[4px]" onSearch={()=>setSearchOpen(false)}></SearchBar>
                        </div>
                    </div>
                }
            

             {/* menu modal */}
            <div id="menu" data-open={isOpen} className={`absolute top-0 left-0 transition-[opacity,visibility] duration-300 ease-in-out ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'} w-full h-[100dvh] flex justify-center items-center bg-[#000000] min-md:hidden z-50`}>
                <div className="w-[50%]">
                    <ul className="flex flex-col gap-[32px] items-center justify-center mb-[20px]">
                        <Link to='/' onClick={()=>setOpen(false)} className={`nav-link text-nowrap ${isHome && activeSection==='banner' ? 'nav-link-active' : ''}`}>Home</Link>
                        <Link to="/#product-listing" onClick={()=>setOpen(false)} className={`nav-link text-nowrap ${isHome && activeSection==='product-listing' ? 'nav-link-active' : ''}`}>Explore</Link>
                        <Link to="/#special-category" onClick={()=>setOpen(false)} className={`nav-link ${isHome && activeSection==='special-category' ? 'nav-link-active' : ''}`}>Trending</Link>
                    </ul>

                    {/* outline menu */}
                    <div className="flex justify-center">
                    <div className="outline flex gap-[15px] items-center search-pill">
                        { userName==='' ?
                            <Link to='/login' onClick={()=>setOpen(false)} title="Login" className="flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10 group"><i className="fa-solid fa-right-to-bracket text-black group-hover:text-[var(--primary)]"></i></Link> :
                            <Link to='/user' onClick={()=>setOpen(false)} title="User" className="flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10"><i className="fa-regular fa-user"></i></Link>
                        }
                        <Link to='/user?tab=notification' onClick={()=>setOpen(false)} title="Notifications" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-regular fa-bell"></i>{unreadCount > 0 &&
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{unreadCount}</span>}
                        </Link>
                        <Link to='/user?tab=wishlist' onClick={()=>setOpen(false)} title="Wishlist" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-regular fa-heart"></i>{wishlistCount > 0 &&
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{wishlistCount}</span>}
                        </Link>
                        <Link to='/cart' onClick={()=>setOpen(false)} title="Cart" className="relative flex items-center justify-center w-[40px] h-[40px] rounded-full text-black transition-colors hover:bg-black/10">
                            <i className="fa-solid fa-cart-shopping"></i>{cartCount > 0 &&
                            <span className="absolute -bottom-[3px] -right-[3px] h-[20px] w-[20px] rounded-full bg-[var(--ink)] text-[color:var(--primary)] text-[length:12px] font-bold flex items-center justify-center">{cartCount}</span>}
                        </Link>
                    </div>
                    </div>
                </div>
            </div>
        </header>

        
        </>
    )
}
