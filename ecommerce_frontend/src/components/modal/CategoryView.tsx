import {useState , useEffect} from 'react'
import {Link} from 'react-router'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import type {CategoryViewProps} from '../../interfaces/types.ts'
import {Pagination} from '../../components/common/Pagination.tsx'
import usePagination from '../../hooks/UsePagination.ts'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'
import {exactRupees} from '../../utils/rupees.ts'

const pageSize = 10;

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

export function CategoryView({category , products , loading , error , onClose , onEdit} : CategoryViewProps){
    useScrollLock();
    const [search , setSearch] = useState<string>('');
    const [useStatus , setStatus] = useState<string>('');

    const stockCounts = [
        {label:'Products' , value:products.length},
        {label:'In stock' , value:products.filter((product)=>stockLabel(product.stock)==='In stock').length},
        {label:'Low stock' , value:products.filter((product)=>stockLabel(product.stock)==='Low stock').length},
        {label:'No stock' , value:products.filter((product)=>stockLabel(product.stock)==='No stock').length},
    ];

    const filteredProducts = products.filter((product)=>{
        const text = search.trim().toLowerCase();
        const isSearchMatch = product.title.toLowerCase().includes(text) || (product.sku ?? '').toLowerCase().includes(text);
        const isStatusMatch = useStatus==='' || stockLabel(product.stock)===useStatus;
        return isSearchMatch && isStatusMatch;
    });
    // newest first , a mongo _id starts with its creation time so a bigger _id is a newer product
    filteredProducts.sort((a , b)=>b._id.localeCompare(a._id));
    const {currentPage , totalPages , start , setPage} = usePagination(filteredProducts.length , pageSize);
    const visibleProducts = filteredProducts.slice(start , start + pageSize);

    // escape closes the panel like a click outside it
    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape'){
                onClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    },[])

    // every filter change goes back to page 1 , the old page may not exist anymore
    function handleSearch(value:string){
        setSearch(value);
        setPage(1);
    }

    function handleStatus(value:string){
        setStatus(value);
        setPage(1);
    }

    return(
        <>
            <div onClick={onClose} className="drawer-overlay">
                <aside onClick={(event)=>event.stopPropagation()} className="drawer">
                    <div className="card-head">
                        <div className="flex items-center gap-[12px] min-w-0">
                            <img src={category.image} alt={category.name} className="max-w-[48px] shrink-0 aspect-square object-cover rounded-[10px] bg-[var(--tint)]"></img>
                            <div className="flex flex-col gap-[4px] min-w-0">
                                <h3 className="panel-title truncate">{category.name}</h3>
                                <p className="text-muted-sm">{products.length} {products.length===1 ? 'product' : 'products'}</p>
                            </div>
                        </div>
                        <div className="flex shrink-0">
                            <Link to={`/special/${encodeURIComponent(category.name.toLowerCase())}`} target="_blank" title="Open in shop" className="btn-icon"><i className="fa-solid fa-arrow-up-right-from-square"></i></Link>
                            <Button onClick={()=>onEdit(category)} title="Edit category" icon="fa-solid fa-pen" variant="btn-icon"></Button>
                            <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                        </div>
                    </div>

                    <div className="flex gap-[12px] max-sm:gap-[8px] py-[16px] px-[24px] max-sm:px-[16px]">
                        {stockCounts.map((count)=>(
                            <div key={count.label} className="flex-1 min-w-0 flex flex-col gap-[4px] p-[12px] max-sm:p-[8px] rounded-[12px] bg-[var(--bg-soft)]">
                                <p className="card-title">{count.value}</p>
                                <p className="text-muted-sm truncate">{count.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-[12px] pb-[16px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                        <div className="flex-1 min-w-0 max-sm:flex-none max-sm:w-[100%]">
                            <Input type="search" name="search" placeholder="search by name or sku" onChange={(field)=>handleSearch(field.value)}></Input>
                        </div>
                        <div className="w-[36%] max-sm:w-[100%]">
                            <select name="status" defaultValue="" onChange={(event)=>handleStatus(event.target.value)} title="Stock status" className="input select">
                                <option value="">Any status</option>
                                <option value="In stock">In stock</option>
                                <option value="Low stock">Low stock</option>
                                <option value="No stock">No stock</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-col flex-1">
                        <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                            <span className="flex-1 min-w-0">Product</span>
                            <span className="w-[20%] max-sm:w-[24%]">Price</span>
                            <span className="w-[26%] max-sm:w-[30%] text-right">Stock</span>
                        </div>

                        {loading && <p className="text-muted-sm py-[20px] px-[24px]">Loading products</p>}
                        {error!=='' && <p className="red-text py-[20px] px-[24px]">products could not load , try again later</p>}
                        {!loading && error==='' && visibleProducts.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">{products.length===0 ? 'No products in this category yet' : 'No products match your search'}</p>}

                        {visibleProducts.map((product)=>(
                            <div key={product._id} className="product-row">
                                <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                    <img src={product.images[0]} alt={product.title} className="max-w-[40px] shrink-0 aspect-square object-contain rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>
                                    <div className="flex flex-col gap-[4px] min-w-0">
                                        <p className="card-title truncate">{product.title}</p>
                                        <p className="text-muted-sm truncate">{product.sku ?? '-'}</p>
                                    </div>
                                </div>
                                <span className="label w-[20%] max-sm:w-[24%]">₹{exactRupees(product.price)}</span>
                                <span className="w-[26%] max-sm:w-[30%] flex justify-end"><span className={`${stockBadge(product.stock)} whitespace-nowrap`}>{stockLabel(product.stock)}</span></span>
                            </div>
                        ))}
                    </div>

                    <Pagination currentPage={currentPage} totalPages={totalPages} start={start} shown={visibleProducts.length} total={filteredProducts.length} onPage={setPage}></Pagination>
                </aside>
            </div>
        </>
    )
}
