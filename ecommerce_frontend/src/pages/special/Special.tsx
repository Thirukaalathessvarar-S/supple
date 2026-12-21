import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {useParams , useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchProducts} from '../../store/asyncThunk/productThunk.ts'
import {readFilters , isMatch , activeFilterCount , sortProducts} from '../../utils/productFilters.ts'
import {sortOptions} from '../../constants/sortOptions.ts'
import {Select} from '../../components/common/Select.tsx'
import {SpecialProductCard} from '../../components/card/SpecialProductCard.tsx'
import {SpecialProductCardSkeleton} from '../../components/card/SpecialProductCardSkeleton.tsx'
import {SpecialFilters} from './SpecialFilters.tsx'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import type {Crumb} from '../../interfaces/types.ts'
import notFound from '../../assets/images/not-found.jpg'
import {Button} from '../../components/common/Button.tsx'
import usePageTitle from '../../hooks/UsePageTitle.ts'

export function Special(){
    const {category} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const products = useSelector((state:RootState)=>state.product.items);
    const loading = useSelector((state:RootState)=>state.product.loading);
    // an empty or unknown category was searched instead , the bread crumb says so
    const isBreadCrumb = useSelector((state:RootState)=>state.product.isSearch);
    const [searchParams , setSearchParams] = useSearchParams();
    const sort = searchParams.get('sort') ?? '';
    const [isFilterOpen , setFilterOpen] = useState<boolean>(false);
    const filters = readFilters(searchParams);
    const middle = Math.ceil(products.length / 2);
    const visibleProducts = sortProducts(products.filter((product , index)=>isMatch(product , index , middle , filters , false)) , sort);
    const activeCount = activeFilterCount(filters);
    // a filter panel taller than a handful of products only gets in the way , so a small category shows none
    const isSmallCatalog = !loading && products.length < 6 && activeCount===0;
    // a tag searched instead of a category reads with a capital letter , like the category names
    const tagName = (category ?? '').charAt(0).toUpperCase() + (category ?? '').slice(1);
    // the category's own name , not the lower case url word , a tag page is named after the tag
    const categoryName = isBreadCrumb ? tagName : !loading && products[0]?.category?.name ? products[0].category.name : (category ?? '');
    usePageTitle(categoryName , `Shop ${categoryName} at Supple.`);
    // the tag crumb is the page you are on , so it links back to this same page
    const crumbs:Crumb[] = isBreadCrumb && products[0] ?
        [{label:products[0].category?.name ?? '' , to:`/special/${products[0].category?.name.toLowerCase()}`} , {label:tagName , to:`/special/${category}`}]
        : [{label:categoryName , to:`/special/${category}`}];

    useEffect(()=>{
        const request = dispatch(fetchProducts(category ?? ''));
        return ()=>{
            request.abort();      // skip a stale response
        };
    } , [category])

    // replace keeps the back button for pages , not for each sort
    function handleSort(value:string){
        const next = new URLSearchParams(searchParams);
        if(value===''){
            next.delete('sort');
        }
        else{
            next.set('sort' , value);
        }
        setSearchParams(next , {replace:true});
    }


    return(
        <>
            <section id="special" className="p-[30px_0px_120px_0px] max-lg:pt-[25px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <Breadcrumb crumbs={crumbs}></Breadcrumb>

                <div className="container flex max-md:flex-col gap-[20px]">
                    {/* the panel folds behind this button on phones , so a long filter list does not push the products away */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className={isSmallCatalog ? 'hidden' : 'hidden max-md:block'}>
                        <Button onClick={()=>setFilterOpen(prev=>!prev)} icon="fa-solid fa-sliders" label={isFilterOpen ? 'Hide filters' : `Filters${activeCount > 0 ? ` (${activeCount})` : ''}`} variant="btn-outline" className="gap-[8px]"></Button>
                    </div>

                    {/* aos cannot animate an element hidden at load , so it sits on this always shown wrapper */}
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className={isSmallCatalog ? 'hidden' : 'w-[25%] max-lg:w-[32%] max-md:w-[100%] shrink-0 self-start sticky top-[20px] max-md:static'}>
                        <SpecialFilters products={products} isFilterOpen={isFilterOpen}></SpecialFilters>
                    </div>

                    {/* products */}
                    <div className="flex-1 min-w-0 max-md:w-[100%] flex flex-col gap-[16px] self-start">
                        {!loading && products.length > 0 &&
                            <div className="flex flex-wrap justify-between items-center gap-[12px]">
                                <p className="text-muted-sm">Showing {visibleProducts.length} of {products.length} products</p>
                                <div className="flex items-center gap-[8px]">
                                    <label htmlFor="sort" className="text-muted-sm text-nowrap cursor-pointer">Sort by</label>
                                    <Select name="sort" options={sortOptions} value={sort} onChange={handleSort}></Select>
                                </div>
                            </div>
                        }
                        <div className="flex flex-wrap gap-[20px] max-sm:justify-between max-sm:gap-x-[0px]">
                            {loading
                                ? Array.from({length:8}).map((_ , i)=>(
                                    <SpecialProductCardSkeleton key={i}></SpecialProductCardSkeleton>
                                ))
                                : visibleProducts.length === 0
                                ? <img data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} src={notFound} alt="no products found" className="block w-full max-w-[480px] mx-auto object-contain"></img>
                                : visibleProducts.map((product)=>(
                                    <SpecialProductCard key={product._id} _id={product._id} slug={product.slug} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} aos="fade-up"></SpecialProductCard>
                                ))
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
