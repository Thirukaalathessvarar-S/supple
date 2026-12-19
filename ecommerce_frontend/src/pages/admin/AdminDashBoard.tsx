import {useEffect , useRef} from 'react'
import {Link} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import {MovingLink} from '../../components/common/MovingLink.tsx'
import {fetchCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {fetchAdminProducts} from '../../store/asyncThunk/adminProductThunk.ts'
import {fetchReviews} from '../../store/asyncThunk/reviewThunk.ts'
import {fetchUserCount , fetchTodayStats} from '../../store/asyncThunk/dashboardThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {StatCardProps} from '../../interfaces/types.ts'
import banner from '../../assets/images/new-banner.png'
import { Footer } from '../../components/navigation/Footer'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {exactRupees} from '../../utils/rupees.ts'

function stockBadge(stock:number){
    if(stock===0){
        return 'badge-danger';
    }
    else if(stock < 10){
        return 'badge-warning';
    }
    return 'badge-discount';
}

function stockLabel(stock:number){
    if(stock===0){
        return 'Out of stock';
    }
    else if(stock < 10){
        return 'Low stock';
    }
    return 'In stock';
}

// ₹ 4,382 , a no-break space keeps ₹ on the number's line
function rupees(amount:number){
    return `₹\u00a0${amount.toLocaleString('en-in' , {maximumFractionDigits:0})}`;
}

function StatCard({icon , label , value , variant , aos , note} : StatCardProps){
    return(
        <>
            <div data-aos={aos} data-aos-offset={200} data-aos-duration={1000} data-aos-once={true} className="card flex-1 max-xl:flex-none max-xl:w-[calc((100%-40px)/3)] p-[24px] max-sm:p-[16px] flex flex-col gap-[16px] max-sm:max-lg:w-[calc((100%-20px)/2)] max-sm:first:w-[100%] mx-auto">
                <div className="flex justify-between items-center gap-[12px]">
                    <span className="text-muted-sm">{label}</span>
                    <span className={`icon-box ${variant}`}><i className={`fa-solid ${icon} fa-fw`}></i></span>
                </div>
                <div className="flex flex-col gap-[4px]">
                    <span className="price-lg">{value}</span>
                    {note && <span className="text-muted-sm">{note}</span>}
                </div>
            </div>
        </>
    )
}

export function AdminDashBoard(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const arrivals = useSelector((state:RootState)=>state.notification.arrivals);
    const openedArrivals = useRef<number>(arrivals);
    // from the categories collection , so a new category shows before it has any products
    const {items:categories , error:categoryError} = useSelector((state:RootState)=>state.category);
    const {items:products , error:productsError} = useSelector((state:RootState)=>state.adminProduct);
    const {items:reviews , error:reviewsError} = useSelector((state:RootState)=>state.review);
    const {userCount , newUserCount , todayStats , error:usersError , statsError} = useSelector((state:RootState)=>state.dashboard);
    const reviewCount = reviews.length;
    // the second line of each card , so all five cards have the same shape
    const lowStockCount = products.filter((product)=>product.stock < 10).length;
    const emptyCategoryCount = categories.filter((category)=>category.productCount===0).length;
    const pendingReviewCount = reviews.filter((review)=>review.status==='pending').length;
    const isStatsFailed = statsError!=='';
    const isFailed = productsError!=='' || reviewsError!=='' || usersError!=='' || isStatsFailed;

    const recentProducts = products.slice(-5);

    useEffect(()=>{
        dispatch(fetchCategories());
    },[])

    useEffect(()=>{
        const token = auth.accessToken ?? '';
        dispatch(fetchAdminProducts());
        dispatch(fetchReviews(token));
        dispatch(fetchUserCount(token));
        dispatch(fetchTodayStats(token));
    },[auth.accessToken])

    // the admin stream brought a new order or review , so the list loads again without a reload
    useEffect(()=>{
        if(arrivals===openedArrivals.current){
            return;
        }
        const token = auth.accessToken ?? '';
        dispatch(fetchReviews(token));
        dispatch(fetchTodayStats(token));
    },[arrivals])

    return(
        <>
            <AdminPageHeader title="Dashboard" subtitle="Overview of your store" action={<span data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="badge-pill gap-[8px]"><i className="fa-solid fa-circle-user"></i>{auth.username}</span>}></AdminPageHeader>

            {(isFailed || categoryError!=='') && <p className="red-text">some data could not load , try signing in again</p>}

            <section id="admin-banner" className="mb-[40px] flex items-end gap-[32px] max-md:flex-col max-md:gap-[0px] pt-[48px] px-[48px] pb-[0px] max-md:pt-[24px] max-md:px-[24px] rounded-[16px] bg-[#000000] overflow-hidden max-lg:mb-[24px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="w-[55%] max-md:w-[100%] self-center flex flex-col gap-[24px] pb-[48px] max-md:pb-[24px] max-lg:gap-[16px]">
                    <p className="eyebrow text-[var(--tertiary)]">Admin dashboard</p>
                    <h1 className="white-text max-w-[560px]">Welcome back, {auth.username}. Your store at a glance.</h1>
                    <div className="flex gap-[32px]">
                        <div className="flex flex-col"><span className="price-lg white-text">{products.length}</span><span className="text-muted-sm muted-soft">Products</span></div>
                        <div className="flex flex-col"><span className="price-lg white-text">{categories.length}</span><span className="text-muted-sm muted-soft">Categories</span></div>
                    </div>
                    <MovingLink to='/admin/products' label="Manage products"></MovingLink>
                </div>

                <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1600} className="w-[45%] min-w-0 flex justify-end max-md:hidden">
                    {/* the photo has empty black space on top , so it is pulled up and clipped by the banner */}
                    <img src={banner} alt="Chanel No 5 perfume bottle and box" className="w-[100%] max-w-[360px] -mt-[60px] aspect-square object-contain"></img>
                </div>
            </section>

            <section id="admin-stats" className="flex flex-wrap gap-[20px] mb-[40px] max-lg:mb-[24px]">
                <StatCard icon="fa-indian-rupee-sign" label="Today's revenue" value={isStatsFailed ? '-' : todayStats ? rupees(todayStats.revenue) : '…'} note={todayStats ? `${todayStats.orders} ${todayStats.orders===1 ? 'order' : 'orders'} · ${rupees(todayStats.yesterdayRevenue)} yesterday` : undefined} variant="tint-green" aos="fade-right"></StatCard>
                <StatCard icon="fa-box" label="Total products" value={`${products.length}`} note={lowStockCount===0 ? 'All in stock' : `${lowStockCount} low or out of stock`} variant="tint-green" aos="zoom-in"></StatCard>
                <StatCard icon="fa-shapes" label="Categories" value={`${categories.length}`} note={emptyCategoryCount===0 ? 'All have products' : `${emptyCategoryCount} without products`} variant="tint-gold" aos="zoom-in"></StatCard>
                <StatCard icon="fa-star" label="Reviews" value={`${reviewCount}`} note={pendingReviewCount===0 ? 'None waiting' : `${pendingReviewCount} waiting for approval`} variant="tint-sky" aos="zoom-in"></StatCard>
                <StatCard icon="fa-users" label="Users" value={`${userCount}`} note={`${newUserCount} joined this week`} variant="tint-violet" aos="fade-left"></StatCard>
            </section>

            <section id="admin-lists" className="flex items-start gap-[32px] max-lg:flex-col max-lg:gap-[0px] mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="card w-[65%] max-lg:w-[100%] min-w-0 overflow-hidden max-lg:mb-[24px]">
                    <div className="card-head"><h3 className="panel-title">Recent products</h3><Link to='/admin/products' className="green-text green-link">View all</Link></div>

                    <div className="flex items-center gap-[12px] py-[14px] px-[24px] border-solid border-[0px_0px_1px_0px] border-[var(--line)] last:border-[0px] eyebrow text-[var(--muted)] bg-[var(--bg-soft)] max-md:justify-between">
                        <span className="w-[42%] max-md:w-[52%] max-sm:w-[56%]">Product</span>
                        <span className="w-[20%] max-md:hidden">Category</span>
                        <span className="w-[15%] max-md:w-[20%] max-sm:hidden">Price</span>
                        <span className="w-[18%] max-md:w-[32%] pl-[5px]">Status</span>
                    </div>

                    {recentProducts.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No products yet</p>}

                    {recentProducts.map((product)=>(
                        <div key={product._id} className="flex items-center gap-[12px] py-[14px] px-[24px] border-solid border-[0px_0px_1px_0px] border-[var(--line)] last:border-[0px] max-md:justify-between">
                            <div className="w-[42%] max-md:w-[52%] max-sm:w-[56%] min-w-0 flex items-center gap-[12px]">
                                <img src={product.images[0]} alt={product.title} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)]"></img>
                                <p className="card-title truncate min-w-0">{product.title}</p>
                            </div>
                            <p className="w-[20%] max-md:hidden min-w-0 truncate text-muted-sm">{product.category?.name}</p>
                            <span className="label w-[15%] max-md:w-[20%] max-sm:hidden">₹{exactRupees(product.price)}</span>
                            <span className="w-[18%] max-md:w-[32%]"><span className={stockBadge(product.stock)}>{stockLabel(product.stock)}</span></span>
                        </div>
                    ))}
                </div>

                <div data-aos="fade-left" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="card w-[35%] max-lg:w-[100%] min-w-0">
                    <div className="card-head"><h3 className="panel-title">Categories</h3><Link to='/admin/categories' className="green-text green-link">Manage</Link></div>

                    <div className="flex flex-col py-[8px] px-[12px]">
                        {categories.length===0 && <p className="text-muted-sm py-[10px] px-[12px]">No categories yet</p>}
                        {categories.map((category)=>(
                            <div key={category._id} className="flex items-center gap-[12px] py-[10px] px-[12px]">
                                <span className="icon-box bg-[var(--tint)]">{category.name[0]}</span>
                                <p className="card-title flex-1 min-w-0 capitalize truncate">{category.name}</p>
                                <span className="text-muted-sm">{category.productCount} items</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    )
}
