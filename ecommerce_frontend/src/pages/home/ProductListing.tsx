import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {Link , useNavigate , useSearchParams} from 'react-router'
import {useMediaQuery} from 'react-responsive'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchHomeProducts} from '../../store/asyncThunk/homeProductThunk.ts'
import {fetchCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {AUTO_LOAD_LIMIT} from '../../constants/homeProducts.ts'
import {ProductCard} from '../../components/card/ProductCard.tsx'
import {ProductCardSkeleton} from '../../components/card/ProductCardSkeleton.tsx'
import {CategoryButton} from '../../components/button/CategoryButton.tsx'
import type {ProductListingProps} from '../../interfaces/types.ts'
import notFound from '../../assets/images/not-found.jpg'
import {Button} from '../../components/common/Button.tsx'

// the category buttons and the product cards , or the results of a header search
export function ProductListing({exploreRef , onLoaded} : ProductListingProps){
    //   category visible count , the same breakpoints as the button widths in CategoryButton (max-lg 1024 , max-sm 640)
    let visibleCount = 6;
    const isMobile = useMediaQuery({
        maxWidth:639
    })
    const isTablet = useMediaQuery({
        minWidth:640,
        maxWidth:1023
    })
    if(isTablet){
        visibleCount=4;
    }
    if(isMobile){
        visibleCount=3;
    }

    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {items:products , loading , loadingMore , hasMore , error , latestRequestId , suggestion} = useSelector((state:RootState)=>state.homeProduct);
    // scrolling loads the next chunk until AUTO_LOAD_LIMIT cards , then only the load more button does
    const isAutoLoading = hasMore && products.length < AUTO_LOAD_LIMIT && error==='';
    const sentinelRef = useRef<HTMLDivElement>(null);
    const {items:allCategories , loading:categoryLoading , error:categoryError} = useSelector((state:RootState)=>state.category);
    const categories = allCategories.filter((category)=>category.productCount > 0);      // an empty category would only show "no products"
    const [useCategory , setCategory] = useState<string>('');
    const [start , setStart] = useState<number>(0);
    const [firstRequestId , setFirstRequestId] = useState<string>('');      // the newest first page request

    // nothing picked yet , so the first category is the selected one
    const activeCategory = useCategory !== '' ? useCategory : categories[0]?.name.toLowerCase() ?? '';
    // fewer categories or a smaller screen can leave an empty row , so never start past the last full row
    const currentStart = Math.min(start , Math.max(0 , categories.length - visibleCount));
    const categoryList = categories.slice(currentStart , currentStart + visibleCount);

    // search term from the url (?search=) , the header sets it , empty means no search
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('search') ?? '';
    const isSearching = searchQuery !== '';
    const isWaiting = !isSearching && activeCategory==='';      // no category to load products for yet
    // a search ignores the category , so categories loading in later must not restart its list
    const listCategory = isSearching ? '' : activeCategory;
    const categoryLabel = categories.find((category)=>category.name.toLowerCase()===activeCategory)?.name ?? activeCategory;

    useEffect(()=>{
        dispatch(fetchCategories());
    },[])

    useEffect(()=>{
        if(isWaiting){
            return;
        }
        const request = dispatch(fetchHomeProducts({category:listCategory , search:searchQuery , skip:0}));
        setFirstRequestId(request.requestId);
        return ()=>{
            request.abort();      // skip a stale response
        };
    },[listCategory , searchQuery , isWaiting])

    // a failed first page still counts , an aborted one keeps loading until the newer one is done
    useEffect(()=>{
        if(firstRequestId!=='' && latestRequestId===firstRequestId && !loading){
            onLoaded();
        }
    },[firstRequestId , latestRequestId , loading])

    function loadMore(){
        dispatch(fetchHomeProducts({category:listCategory , search:searchQuery , skip:products.length}));
    }

    // the skeleton row under the cards loads the next chunk when it scrolls near the screen
    useEffect(()=>{
        const row = sentinelRef.current;
        if(!row || !isAutoLoading || loading || loadingMore){
            return;
        }
        const observer = new IntersectionObserver((entries)=>{
            if(entries[0].isIntersecting){
                loadMore();
            }
        } , {rootMargin:'200px'});
        observer.observe(row);
        return ()=>{
            observer.disconnect();
        };
    },[isAutoLoading , loading , loadingMore , products.length , listCategory , searchQuery])

    function handleCategory(category:string){
        setCategory(category);
    }

    function reduceCategory(){
        setStart(currentStart - 1);
    }

    function increaseCategory(){
        setStart(currentStart + 1);
    }

    return(
        <section ref={exploreRef} id="product-listing" className="pt-[120px] max-lg:pt-[90px] max-sm:pt-[60px]">
            {isSearching ?
                <div className="container flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[12px] mb-[40px]">
                    <div data-aos="fade-right" data-aos-once={true} data-aos-offset={30} data-aos-duration={1300} className="flex flex-col gap-[4px] overflow-hidden">
                        <h2 className="serif-title break-words">Results for "{suggestion!=='' && !loading ? suggestion : searchQuery}"</h2>
                        {suggestion!=='' && !loading && <p className="text-muted-sm break-words">Nothing matched "{searchQuery}" , so these are for "{suggestion}"</p>}
                    </div>
                    <Button aos="fade-left" aosOffset={200} aosDuration={1300} onClick={()=>navigate('/#product-listing')} icon="fa-solid fa-xmark" label="Clear search" variant="btn-outline" className="gap-[8px]"></Button>
                </div> :
                <>
                    <div className="container flex justify-between items-center gap-[12px] mb-[40px]">
                        <h2 data-aos="fade-right" data-aos-once={true} data-aos-offset={30} data-aos-duration={1300} className="serif-title">Browse by Category</h2>
                        <div data-aos="fade-left" data-aos-once={true} data-aos-offset={30} data-aos-duration={1300} className="btn-outline category-arrows inline-flex items-center shrink-0">
                            <Button onClick={reduceCategory} isDisabled={currentStart===0} title="Previous categories" icon="fa-solid fa-caret-left arrow-icon" variant="arrow-btn"></Button>
                            <div className="w-[2px] h-[15px] bg-[var(--line-strong)]"></div>
                            <Button onClick={increaseCategory} isDisabled={currentStart+visibleCount>=categories.length} title="Next categories" icon="fa-solid fa-caret-right arrow-icon" variant="arrow-btn"></Button>
                        </div>
                    </div>

                    <div data-aos="fade-right" data-aos-once={true} data-aos-offset={30} data-aos-duration={1300} className="container flex justify-center gap-[20px] mb-[30px]">
                        {categoryError!=='' && categories.length===0 && <p className="red-text">categories could not load , try again later</p>}
                        {!categoryLoading && categoryError==='' && categories.length===0 && <p className="text-muted-sm">no categories yet</p>}
                        {categoryList.map((category)=>(
                            <CategoryButton key={category._id} useCategory={activeCategory} category={category.name.toLowerCase()} label={category.name} image={category.image} handleCategory={handleCategory}></CategoryButton>
                        ))}
                    </div>
                </>
            }


            {isWaiting ?
                (categoryLoading &&
                    <div className="container flex flex-wrap gap-[20px] max-sm:gap-x-[12px]">
                        {Array.from({length:4}).map((_ , i)=>(
                            <ProductCardSkeleton key={i}></ProductCardSkeleton>
                        ))}
                    </div>
                ) :

                loading ?
                <div className="container flex flex-wrap gap-[20px] max-sm:gap-x-[12px]">
                    {Array.from({length:4}).map((_ , i)=>(
                        <ProductCardSkeleton key={i}></ProductCardSkeleton>
                    ))}
                </div> :

                products.length===0 && isSearching ?
                <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container">
                    {/* a search with nothing found still leads somewhere , every category is one click away */}
                    <div className="w-[50%] max-lg:w-[70%] max-md:w-[100%] mx-auto flex flex-col items-center gap-[20px] text-center card p-[30px] max-sm:p-[20px]">
                        <img src={notFound} alt="No products found" className="block w-[50%] max-w-full"></img>
                        <div>
                            <h2 className="mb-[8px] break-words">No products match "{searchQuery}"</h2>
                            <p className="text-muted-sm">Check the spelling , or pick a category</p>
                        </div>
                        {categories.length > 0 &&
                            <div className="flex flex-wrap justify-center gap-[8px]">
                                {categories.map((category)=>(
                                    <Link key={category._id} to={`/special/${encodeURIComponent(category.name.toLowerCase())}`} className="chip">{category.name}</Link>
                                ))}
                            </div>
                        }
                        <Link to='/#product-listing' className="btn">Browse all products</Link>
                    </div>
                </div> :

                products.length===0 ?
                <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="container flex flex-col items-center justify-center">
                    <h2>No products here yet</h2>
                    <img src={notFound} alt="No products found" className="block w-[50%] max-md:w-[80%] max-w-full"></img>
                </div> :

                <>
                    {/* every loaded card shows , only the first 4 animate (aos misses cards added later) */}
                    <div className="container flex flex-wrap gap-[20px] max-sm:gap-x-[12px]">
                        {products.map((product , index)=>(
                            <ProductCard key={product._id} _id={product._id} slug={product.slug} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} aos={['fade-right' , 'zoom-in' , 'zoom-in' , 'fade-left'][index]}></ProductCard>
                        ))}
                    </div>

                    {/* one row of skeletons : 4 on desktop , 3 on tablet , 2 on a large phone , 1 on a phone , it loads the next chunk */}
                    {isAutoLoading &&
                        <div ref={sentinelRef} className="container flex flex-wrap gap-[20px] max-sm:gap-x-[12px] mt-[20px]">
                            {Array.from({length:4}).map((_ , i)=>(
                                <div key={i} className={i===0 ? 'contents' : i===1 ? 'contents max-sm:hidden' : i===2 ? 'contents max-md:hidden' : 'contents max-lg:hidden'}><ProductCardSkeleton></ProductCardSkeleton></div>
                            ))}
                        </div>
                    }

                    {error!=='' &&
                        <div className="container flex flex-col items-center gap-[12px] mt-[40px]">
                            <p className="red-text">more products could not load</p>
                            <Button onClick={loadMore} label="Try again" variant="btn-outline"></Button>
                        </div>
                    }

                    {/* a search has no category page , so it only gets the load more button */}
                    {!isAutoLoading && error==='' && (hasMore || !isSearching) &&
                        <div className="container flex flex-wrap justify-center items-center gap-x-[30px] gap-y-[16px] mt-[40px]">
                            {hasMore &&
                                <Button onClick={loadMore} isDisabled={loadingMore} icon={loadingMore ? 'fa-solid fa-spinner fa-spin' : ''} label={loadingMore ? 'Loading…' : 'Load more'} variant="btn-outline" className="gap-[8px] disabled:opacity-40"></Button>
                            }
                            {!isSearching &&
                                <Link to={`/special/${encodeURIComponent(activeCategory)}`} className="label inline-flex items-center gap-[8px] cursor-pointer hover:underline">See all in {categoryLabel}<i className="fa-solid fa-caret-right"></i></Link>
                            }
                        </div>
                    }
                </>
            }
        </section>
    )
}
