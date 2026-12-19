import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {useParams , useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchProducts} from '../../store/asyncThunk/productThunk.ts'
import {readFilters , isMatch , activeFilterCount} from '../../utils/productFilters.ts'
import {SpecialProductCard} from '../../components/card/SpecialProductCard.tsx'
import {SpecialProductCardSkeleton} from '../../components/card/SpecialProductCardSkeleton.tsx'
import {SpecialFilters} from './SpecialFilters.tsx'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import type {Crumb} from '../../interfaces/types.ts'
import notFound from '../../assets/images/not-found.jpg'
import {Button} from '../../components/common/Button.tsx'

export function Special(){
    const {category} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const products = useSelector((state:RootState)=>state.product.items);
    const loading = useSelector((state:RootState)=>state.product.loading);
    // an empty or unknown category was searched instead , the bread crumb says so
    const isBreadCrumb = useSelector((state:RootState)=>state.product.isSearch);
    const [searchParams] = useSearchParams();
    const [isFilterOpen , setFilterOpen] = useState<boolean>(false);
    const filters = readFilters(searchParams);
    const middle = Math.ceil(products.length / 2);
    const visibleProducts = products.filter((product , index)=>isMatch(product , index , middle , filters , false));
    const activeCount = activeFilterCount(filters);
    const crumbs:Crumb[] = isBreadCrumb && products[0] ?
        [{label:products[0].category?.name ?? '' , to:`/special/${products[0].category?.name.toLowerCase()}`} , {label:category ?? '' , to:'/special/'}]
        : [{label:category ?? '' , to:`/special/${category}`}];

    useEffect(()=>{
        const request = dispatch(fetchProducts(category ?? ''));
        return ()=>{
            request.abort();      // skip a stale response
        };
    } , [category])


    return(
        <>
            <section id="special" className="p-[30px_0px_120px_0px] max-lg:pt-[25px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <Breadcrumb crumbs={crumbs}></Breadcrumb>

                <div className="container flex max-md:flex-col gap-[20px]">
                    {/* the panel folds behind this button on phones , so a long filter list does not push the products away */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="hidden max-md:block">
                        <Button onClick={()=>setFilterOpen(prev=>!prev)} icon="fa-solid fa-sliders" label={isFilterOpen ? 'Hide filters' : `Filters${activeCount > 0 ? ` (${activeCount})` : ''}`} variant="btn-outline" className="gap-[8px]"></Button>
                    </div>

                    {/* aos cannot animate an element hidden at load , so it sits on this always shown wrapper */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="w-[25%] max-lg:w-[32%] max-md:w-[100%] shrink-0 self-start sticky top-[20px] max-md:static">
                        <SpecialFilters products={products} isFilterOpen={isFilterOpen}></SpecialFilters>
                    </div>

                    {/* products */}
                    <div className="flex-1 min-w-0 max-md:w-[100%] flex flex-col gap-[16px] self-start">
                        {!loading && products.length > 0 && <p className="text-muted-sm">Showing {visibleProducts.length} of {products.length} products</p>}
                        <div className="flex flex-wrap gap-[20px]">
                            {loading
                                ? Array.from({length:8}).map((_ , i)=>(
                                    <SpecialProductCardSkeleton key={i}></SpecialProductCardSkeleton>
                                ))
                                : visibleProducts.length === 0
                                ? <img data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} src={notFound} alt="no products found" className="block w-full max-w-[480px] mx-auto object-contain"></img>
                                : visibleProducts.map((product)=>(
                                    <SpecialProductCard key={product._id} _id={product._id} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} aos="fade-up"></SpecialProductCard>
                                ))
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
