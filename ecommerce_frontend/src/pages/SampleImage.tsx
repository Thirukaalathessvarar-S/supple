import { Link , useLocation , useParams} from 'react-router';
import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchProductDetails} from '../store/asyncThunk/productThunk.ts'
import type {RootState , AppDispatch} from '../store/store.ts'

function Tile({src , alt , className} : {src:string , alt:string , className:string}){
    return(
        <div className={`min-w-0 p-[8px] max-md:p-[6px] ${className}`}>
            <div className="flex flex-1 items-center justify-center bg-[var(--tint)] rounded-[24px] overflow-hidden p-[24px] max-md:p-[16px] max-sm:p-[12px] hover:bg-[var(--line)] transition-colors duration-300 cursor-pointer">
                <img src={src} alt={alt} className="w-[100%] min-w-0 aspect-square object-contain"></img>
            </div>
        </div>
    )
}

export function SampleImage(){
    const { id } = useParams();
    const location = useLocation();
    const images: string[] = location.state ?? [];
    const dispatch = useDispatch<AppDispatch>();
    const detail = useSelector((state:RootState)=>state.productDetail);
    const isThisProduct = detail.item?._id===id;

    // a shared or new tab link has no router state , so the images come from the product itself
    useEffect(()=>{
        if(images.length > 0){
            return;
        }
        dispatch(fetchProductDetails(id ?? ''));
    },[id])

    const fetched = isThisProduct ? detail.item?.images ?? [] : [];
    const isLoading = images.length===0 && (detail.loading || (!isThisProduct && detail.error===''));
    const list = images.length > 0 ? images : fetched;
    const featured = list[0];
    const side = list.slice(1 , 3);
    const rest = list.slice(3);

    return(
        <>
            <section id="sample-image" className="bg-[var(--bg-soft)] p-[40px_0px_80px_0px] max-md:p-[24px_0px_60px_0px]">
                <div className="container">
                    {/* heading */}
                    <div className="flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[12px] mb-[24px] max-md:mb-[16px]">
                        <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="flex flex-col gap-[4px]">
                            <p className="eyebrow text-[color:var(--muted)]">Gallery</p>
                            <h2>Sample Images</h2>
                        </div>
                        <Link data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} to={`/product/${id}`} className="btn-outline">Back to Product</Link>
                    </div>

                    {isLoading ?
                        <p className="text-muted-sm"><i className="fa-solid fa-spinner"></i> loading images</p> :

                        list.length === 0 ?
                        <p className="text-muted-sm">No images to show.</p>
                    :
                        <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="flex flex-wrap -m-[8px] max-md:-m-[6px]">
                            {/* featured row : one large + two stacked */}
                            <div className="flex flex-row flex-wrap w-[100%]">
                                <Tile src={featured} alt="Sample 1" className="flex w-[66.66%] max-md:w-[100%]"></Tile>
                                {side.length > 0 &&
                                    <div className="flex flex-col w-[33.33%] min-w-0 max-md:w-[100%] max-md:flex-row max-sm:flex-col">
                                        {side.map((image , index)=>(
                                            <Tile key={image} src={image} alt={`Sample ${index + 2}`} className="flex flex-1"></Tile>
                                        ))}
                                    </div>
                                }
                            </div>

                            {/* remaining images */}
                            {rest.map((image , index)=>(
                                <Tile key={image} src={image} alt={`Sample ${index + 4}`} className="flex w-[33.33%] max-md:w-[50%] max-sm:w-[100%]"></Tile>
                            ))}
                        </div>
                    }
                </div>
            </section>
        </>
    )
}
