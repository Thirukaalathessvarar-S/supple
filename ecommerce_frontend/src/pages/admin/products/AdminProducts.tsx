import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useSearchParams} from 'react-router'
import useDebounce from '../../../hooks/UseDebounce.ts'
import {fetchAdminProductPage} from '../../../store/asyncThunk/adminProductThunk.ts'
import {ADMIN_PRODUCT_PAGE_SIZE , ADMIN_SEARCH_DELAY_MS} from '../../../constants/adminProducts.ts'
import {fetchCategories} from '../../../store/asyncThunk/categoryThunk.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {AdminProduct} from '../../../interfaces/types.ts'
import {AdminPageHeader} from '../../../components/admin/AdminPageHeader.tsx'
import {Pagination} from '../../../components/common/Pagination.tsx'
import {ProductModal} from './ProductModal.tsx'
import {DeleteProductModal} from './DeleteProductModal.tsx'
import {ImportProductsModal} from './ImportProductsModal.tsx'
import {Button} from '../../../components/common/Button.tsx'
import {Input} from '../../../components/common/Input.tsx'
import {wholeRupees , exactRupees} from '../../../utils/rupees.ts'
import {Select} from '../../../components/common/Select.tsx'
import {ProductThumb} from '../../../components/common/ProductThumb.tsx'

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
        return 'No stock';
    }
    else if(stock < 10){
        return 'Low stock';
    }
    return 'In stock';
}

function formatDate(date:string | undefined){
    return date ? new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'}) : '-';
}

export function AdminProducts(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    // the server sends one page , already searched , filtered and sorted newest first
    const {items , total , page:currentPage , totalPages , loading , error} = useSelector((state:RootState)=>state.adminProductPage);
    const categories = useSelector((state:RootState)=>state.category.items);
    const [search , setSearch] = useState<string>('');
    // the typed text is sent once typing stops
    const searchQuery = useDebounce(search.trim() , ADMIN_SEARCH_DELAY_MS);
    const [useCategory , setCategory] = useState<string>('');
    // the dashboard opens this page with ?status=low or ?status=out
    const [searchParams] = useSearchParams();
    const [useStatus , setStatus] = useState<string>(searchParams.get('status') ?? '');
    const [page , setPage] = useState<number>(1);
    const [isOpen , setOpen] = useState<boolean>(false);
    const [useEdit , setEdit] = useState<AdminProduct | null>(null);
    const [useDelete , setDelete] = useState<AdminProduct | null>(null);
    const [isImport , setImport] = useState<boolean>(false);
    const [useProduct , setProduct] = useState<string>('');
    const start = (currentPage - 1) * ADMIN_PRODUCT_PAGE_SIZE;

    useEffect(()=>{
        dispatch(fetchCategories());
    },[])

    useEffect(()=>{
        const request = dispatch(fetchAdminProductPage({page , search:searchQuery , category:useCategory , stock:useStatus , token:auth.accessToken ?? ''}));
        return ()=>{
            request.abort();      // skip a stale page
        };
    },[page , searchQuery , useCategory , useStatus])

    // after a save or delete the same page loads again , the server moves it back if it is gone
    function loadProducts(){
        dispatch(fetchAdminProductPage({page , search:searchQuery , category:useCategory , stock:useStatus , token:auth.accessToken ?? ''}));
    }

    // every filter change goes back to page 1 , the old page may not exist anymore
    function handleSearch(value:string){
        setSearch(value);
        setPage(1);
    }

    function handleCategory(value:string){
        setCategory(value);
        setPage(1);
    }

    function handleStatus(value:string){
        setStatus(value);
        setPage(1);
    }

    function handleRow(product:AdminProduct){
        setProduct(useProduct===product._id ? '' : product._id);
    }

    function handleAdd(){
        setEdit(null);
        setOpen(true);
    }

    function handleEdit(product:AdminProduct){
        setEdit(product);
        setOpen(true);
    }

    function handleClose(){
        setOpen(false);
        setEdit(null);
    }

    return(
        <>
            <AdminPageHeader crumb="Products" title="Products" subtitle="Add, edit and remove products from your catalogue." action={<div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="flex flex-wrap gap-[12px]"><Button onClick={()=>setImport(true)} icon="fa-solid fa-file-csv" label="Import CSV" variant="btn-outline" className="gap-[8px]"></Button><Button onClick={handleAdd} icon="fa-solid fa-plus" label="Add product" className="gap-[8px]"></Button></div>}></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">products could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-products" className="card min-w-0 overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="flex flex-wrap gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="max-[900px]:w-[100%]">
                        <Input type="search" name="search" placeholder="search by name" onChange={(field)=>handleSearch(field.value)}></Input>
                    </div>
                    <div className="w-[22%] max-[900px]:w-[48%] max-[400px]:w-[65%]">
                        <Select name="category" defaultValue="" onChange={(value)=>handleCategory(value)} title="Category" className="capitalize" options={[{value:'' , label:'All categories'} , ...categories.map((category)=>({value:category._id , label:category.name}))]}></Select>
                    </div>
                    <div className="w-[22%] max-[900px]:w-[48%] max-[400px]:w-[65%]">
                        <Select name="status" value={useStatus} onChange={(value)=>handleStatus(value)} title="Stock status" options={[{value:'' , label:'Any status'} , {value:'in' , label:'In stock'} , {value:'low' , label:'Low stock'} , {value:'out' , label:'No stock'}]}></Select>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                        <span className="flex-1 min-w-0">Product</span>
                        <span className="w-[16%] max-md:hidden">Category</span>
                        <span className="w-[12%] max-md:w-[18%] max-sm:w-[22%]">Price</span>
                        <span className="w-[14%] max-sm:hidden">Stock</span>
                        <span className="w-[14%] max-md:w-[24%] max-sm:w-[34%]">Actions</span>
                    </div>

                    {/* a reload after save keeps the old rows on screen , so only the first load shows this */}
                    {loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading products</p>}
                    {!loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No products match your search</p>}

                    {items.map((product)=>{
                        const isOpen = useProduct===product._id;
                        return(
                            <div key={product._id} className="flex flex-col">
                                <div onClick={()=>handleRow(product)} title="Show details" className={`product-row cursor-pointer ${isOpen ? 'bg-[var(--tint)]' : ''}`}>
                                    <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                        <ProductThumb src={product.images[0]} alt={product.title} className="max-w-[40px] w-[100%] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)]"></ProductThumb>
                                        <div className="flex flex-col gap-[4px] min-w-0">
                                            <p className="card-title truncate">{product.title}</p>
                                            <p className="text-muted-sm truncate hidden max-sm:block">{product.stock} in stock</p>
                                        </div>
                                    </div>
                                    <span className="w-[16%] max-md:hidden overflow-hidden"><span className="tag capitalize max-w-[100%]"><span className="truncate">{product.category?.name ?? '-'}</span></span></span>
                                    <span className="label w-[12%] max-md:w-[18%] max-sm:w-[22%]">₹{exactRupees(product.price)}</span>
                                    <span className="w-[14%] max-sm:hidden"><span className={`${stockBadge(product.stock)} whitespace-nowrap`}>{product.stock} , {stockLabel(product.stock).toLowerCase()}</span></span>
                                    {/* edit and delete stay on this row , so their clicks do not open the details */}
                                    <span onClick={(event)=>event.stopPropagation()} className="w-[14%] max-md:w-[24%] max-sm:w-[34%] flex justify-start gap-[4px]">
                                        <Button onClick={()=>handleEdit(product)} title="Edit" icon="fa-solid fa-pen" variant="btn-icon btn-icon-slim"></Button>
                                        <Button onClick={()=>setDelete(product)} title="Delete" icon="fa-solid fa-trash text-red-600" variant="btn-icon btn-icon-slim"></Button>
                                    </span>
                                </div>

                                {isOpen &&
                                    <div className="flex flex-wrap gap-[24px] py-[16px] px-[24px] max-sm:px-[16px] bg-[var(--bg-soft)] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                        <div className="flex-1 min-w-0 flex flex-col gap-[12px] max-md:flex-none max-md:w-[100%]">
                                            <div className="flex flex-wrap gap-[8px]">
                                                {product.images.map((image , index)=>(
                                                    <ProductThumb key={`${image}-${index}`} src={image} alt={`${product.title} image ${index + 1}`} className="max-w-[64px] w-[100%] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)]"></ProductThumb>
                                                ))}
                                            </div>
                                            <p className="eyebrow muted-color">Description</p>
                                            <p className="text-muted-sm whitespace-pre-line break-words">{product.description || '-'}</p>
                                            {product.tags && product.tags.length > 0 &&
                                                <div className="flex flex-wrap gap-[8px]">
                                                    {product.tags.map((tag)=>(
                                                        <span key={tag} className="tag">{tag}</span>
                                                    ))}
                                                </div>
                                            }
                                            {[
                                                {label:'Return policy' , value:product.returnPolicy || '-'},
                                                {label:'Warranty' , value:product.warrantyInformation || '-'},
                                                {label:'Shipping' , value:product.shippingInformation || '-'},
                                            ].map((row)=>(
                                                <div key={row.label} className="flex flex-col gap-[4px]">
                                                    <p className="eyebrow muted-color">{row.label}</p>
                                                    <p className="text-muted-sm break-words">{row.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="w-[34%] max-md:w-[100%] flex flex-col gap-[8px]">
                                            <p className="eyebrow muted-color">Details</p>
                                            {[
                                                {label:'SKU' , value:product.sku || '-'},
                                                {label:'Brand' , value:product.brand || '-'},
                                                {label:'Price' , value:`₹ ${wholeRupees(product.price)}`},
                                                {label:'Discount' , value:product.discount ? `${product.discount}%` : '-'},
                                                {label:'Stock' , value:`${product.stock} , ${stockLabel(product.stock).toLowerCase()}`},
                                                {label:'Rating' , value:product.rating!==undefined ? `${product.rating} / 5` : '-'},
                                                {label:'Weight' , value:product.weight ? `${product.weight} kg` : '-'},
                                                {label:'Dimensions' , value:product.dimensions?.width ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth}` : '-'},
                                                {label:'Added' , value:formatDate(product.createdAt)},
                                                {label:'Updated' , value:formatDate(product.updatedAt)},
                                            ].map((row)=>(
                                                <div key={row.label} className="flex justify-between gap-[12px]">
                                                    <p className="text-muted-sm">{row.label}</p>
                                                    <p className="label text-right min-w-0 break-words">{row.value}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                }
                            </div>
                        )
                    })}
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={items.length} total={total} onPage={setPage}></Pagination>
            </section>

            {isOpen && <ProductModal product={useEdit} onClose={handleClose} onSaved={loadProducts}></ProductModal>}
            {isImport && <ImportProductsModal onClose={()=>setImport(false)} onImported={loadProducts}></ImportProductsModal>}
            {useDelete && <DeleteProductModal product={useDelete} onClose={()=>setDelete(null)} onDeleted={loadProducts}></DeleteProductModal>}
        </>
    )
}
