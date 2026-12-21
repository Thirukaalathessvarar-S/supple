import {Link , useNavigate} from 'react-router'
import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import toast from 'react-hot-toast'
import type {RootState , AppDispatch} from '../../store/store.ts'
import useAddToCart from '../../hooks/UseAddToCart.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import {DeliveryCheck} from '../../components/common/DeliveryCheck.tsx'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import type {ProductOverviewProps , Crumb} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {NotifyMeButton} from '../../components/button/NotifyMeButton.tsx'
import {WishlistButton} from '../../components/button/WishlistButton.tsx'
import { ImageModal } from '../../components/modal/ImageModal.tsx'
import {ShareModal} from '../../components/modal/ShareModal.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'
import {exactRupees} from '../../utils/rupees.ts'
import {productPath} from '../../utils/productPath.ts'
import {defaultReturnPolicy , defaultWarranty , defaultShipping} from '../../constants/productPolicies.ts'

export function ProductOverview({item , productExtra , quantity , onQuantity , onShowReviews} : ProductOverviewProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const addItem = useAddToCart();
    const auth = useSelector((state:RootState)=>state.auth);
    const cart = useSelector((state:RootState)=>state.cart.items);
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);
    // same category and in stock , the page's suggestions load these , the cart's older list is left out
    const relatedFor = useSelector((state:RootState)=>state.productDetail.relatedFor).filter((product)=>product.category?._id===item.category?._id);
    const [useImage , setImage] = useState<string>();
    const [zoomModal , setZoomModal] = useState<boolean>(false);
    const [shareModal , setShareModal] = useState<boolean>(false);

    // item exist , button follows the cart so it changes right after the click
    const buttonState = cart.some((cartEntry)=>cartEntry.productId===item._id);
    const category = item.category?.name.toLowerCase();      // shop urls use the lowercase name
    const subTag = productExtra.tags[1] || productExtra.tags[0];
    const crumbs:Crumb[] = [{label:category ?? '' , to:`/special/${category}`}];
    if(subTag){
        crumbs.push({label:subTag , to:`/special/${subTag}`});
    }
    crumbs.push({label:item.title , to:productPath(item._id , item.slug)});

    const discount = item.discount ?? 0;
    const actualPrice = Math.round(item.price * (100 - discount) / 100);
    const shownImage = useImage ?? item.images[0];
    // the stock is 0 until the details arrive , so it waits for them
    const isLoaded = productExtra.sku!=='' || productExtra.description!=='';
    let stockText = 'Checking stock';
    if(isLoaded){
        stockText = productExtra.stock===0 ? 'Out of stock' : productExtra.stock < 15 ? `Only ${productExtra.stock} left` : 'In stock';
    }
    const isSoldOut = isLoaded && productExtra.stock===0;
    const hasImages = item.images.length>1;
    // past 3 images the last tile opens the full gallery
    const hasMoreImages = item.images.length>3;
    const visibleImages = hasMoreImages ? item.images.slice(0 , 2) : item.images;

    // another product starts on its first image
    useEffect(()=>{
        setImage(undefined);
    }, [item._id])

    // the free delivery amount is the admin's setting , asked again on every product so a change shows
    useEffect(()=>{
        dispatch(fetchSetting());
    }, [item._id])

    function handleImage(image:string){
        setImage(image);
    }

    // the arrows step through the images , past the last one it starts again
    function changeImage(step:number){
        const total = item.images.length;
        setImage((prev)=>{
            const index = item.images.indexOf(prev ?? item.images[0]);
            return item.images[(index + step + total) % total];
        });
    }

    function addQuantity(){
        onQuantity(quantity + 1);
    }

    function reduceQuantity(){
        onQuantity(quantity - 1);
    }

    function handleLink(){
        if(!item || buttonState){
            return;
        }
        addItem(item._id , quantity);
    }

    // buy now orders only this product , the cart is left as it is
    function handleBuyNow(){
        if(!item){
            return;
        }
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login' , {state:{from:productPath(item._id , item.slug)}});
            return;
        }
        if(productExtra.stock===0){
            toast('out of stock');
            return;
        }
        navigate(`/checkout?buy=${item._id}&qty=${quantity}`);
    }

    return(
        <section id="product-page" className="bg-[var(--bg-soft)] p-[30px_0px_45px_0px] max-lg:py-[25px]">
            <Breadcrumb crumbs={crumbs} variant="mb-[20px]"></Breadcrumb>

            <div className="container flex flex-row flex-nowrap gap-[30px] max-lg:gap-[24px] max-md:flex-wrap max-md:gap-[40px] justify-center items-stretch">
                {/* image */}
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="w-[55%] max-md:w-[100%] flex items-start relative">
                    <Button onClick={()=>setZoomModal(true)} title="Zoom image" variant="zoom-btn" className="w-[100%] flex flex-col">
                        <img className="w-[100%] aspect-[5/4] object-cover" src={shownImage} alt={item.title}></img>
                    </Button>
                    {hasImages &&
                        <div className="image-arrows">
                            <Button onClick={()=>changeImage(-1)} title="Previous image" icon="fa-solid fa-chevron-left fa-fw" variant="image-arrow"></Button>
                            <Button onClick={()=>changeImage(1)} title="Next image" icon="fa-solid fa-chevron-right fa-fw" variant="image-arrow"></Button>
                        </div>
                    }
                </div>

                {/* content */}
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="w-[45%] max-md:w-[100%] flex flex-col justify-between gap-[10px] pb-[12px] max-md:pb-[0px]">
                    <div className="flex items-center justify-between gap-[15px]">
                        <div className='flex flex-col gap-[10px]'>
                            <h1 className="product-title">{item.title}</h1>
                            <Button onClick={onShowReviews} title="Read the reviews" variant="rating-link">
                                <span className="flex gap-[4px]">
                                    {[1 , 2 , 3 , 4 , 5].map((star)=>(
                                        <i key={star} className={`fa-solid fa-star text-[length:var(--rating-size)] ${star <= Math.round(item.rating) ? 'text-[var(--tertiary)]' : 'text-[var(--line-strong)]'}`}></i>
                                    ))}
                                </span>
                                <span className="text-muted-sm font-[400]">{productExtra.reviews.length===0 ? 'No reviews yet' : `${item.rating}/5 (${productExtra.reviews.length} ${productExtra.reviews.length===1 ? 'Review' : 'Reviews'})`}</span>
                            </Button>
                        </div>

                        <div className='flex gap-[10px]'>
                            <Button onClick={()=>setShareModal(true)} title="Share" icon="fa-solid fa-share-nodes" variant="btn-icon btn-icon-round" className="ink-color"></Button>
                            <WishlistButton productId={item._id} variant="btn-icon btn-icon-round ink-color disabled:opacity-40"></WishlistButton>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-[8px] gap-y-[4px] pt-[12px] border-solid border-t-[1px] border-[var(--line)]">
                        <p className="product-price">₹{exactRupees(actualPrice)}</p>
                        {discount > 0 &&
                            <p className="price-was text-nowrap max-sm:text-wrap">₹{exactRupees(item.price)} <span className="ms-[5px] inline-block text-[var(--tertiary)] text-[length:var(--price-off-size)] leading-[calc(var(--price-off-size)+4px)] font-bold font-satoshi">({Math.round(discount)}% off)</span></p>
                        }
                    </div>

                    <div className="flex flex-col gap-[14px] max-lg:gap-[10px] pt-[12px] border-solid border-t-[1px] border-[var(--line)]">
                        {[{label:'Brand' , content:<p className="overview-value">{productExtra.brand || item.brand || 'Generic'}</p>} , {label:'Availability' , content:<p className={isLoaded && productExtra.stock < 15 ? 'red-text' : 'green-text'}>{stockText}</p>} , {label:'Tags' , content:<div className="flex flex-wrap gap-[8px]">{productExtra.tags.map((tag)=>(<p key={tag} className="tag">{tag}</p>))}</div>} , {label:'Quantity' , content:<div className="flex items-center rounded-[6px] border-solid border-[2px] border-(color:--qty-line) overflow-hidden"><Button onClick={reduceQuantity} isDisabled={quantity <= 1} title="Remove one" label="-" variant="qty-btn-sm qty-btn-cart qty-btn-minus"></Button><p className="cart-qty border-solid border-x-[2px] border-(color:--qty-line)">{quantity}</p><Button onClick={addQuantity} isDisabled={!isLoaded || quantity >= productExtra.stock} title="Add one" label="+" variant="qty-btn-sm qty-btn-cart"></Button></div>}].filter((row)=>!(isSoldOut && row.label==='Quantity') && !(row.label==='Tags' && productExtra.tags.length===0)).map((row)=>(
                            <div key={row.label} className="flex items-center gap-[16px]">
                                <p className="overview-label">{row.label}:</p>
                                {row.content}
                            </div>
                        ))}
                    </div>

                    {isSoldOut ?
                        <div className="flex flex-col gap-[14px]">
                            {/* tablets and phones have Notify me in the bar pinned at the bottom , so it shows once */}
                            <div className="flex max-lg:hidden">
                                <NotifyMeButton productId={item._id} className="w-[48%]"></NotifyMeButton>
                            </div>
                            {relatedFor.length > 0 &&
                                <div className="flex flex-col gap-[10px]">
                                    <p className="overview-value">In stock now, similar to this</p>
                                    <div className="flex gap-[12px]">
                                        {relatedFor.slice(0 , 3).map((product)=>(
                                            <Link key={product._id} to={productPath(product._id , product.slug)} title={product.title} className="alt-product w-[31%]">
                                                <img src={product.images[0]} alt={product.title} className="w-[100%] aspect-square object-cover rounded-[10px]"></img>
                                                <p className="text-muted-sm font-[400] truncate">{product.title}</p>
                                                <p className="overview-value">₹{exactRupees(Math.round(product.price * (100 - (product.discount ?? 0)) / 100))}</p>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            }
                        </div>

                        // tablets and phones buy from the bar pinned at the bottom , so the buttons show once
                        : <div className="flex justify-between gap-[16px] max-lg:hidden">
                            {buttonState ?
                                <Link to='/cart' className="btn-outline btn-outline-md w-[48%]">Go to Cart</Link>
                                : <Button onClick={handleLink} label="Add to Cart" className="w-[48%]"></Button>
                            }
                            <Button onClick={handleBuyNow} label="Buy Now" variant="btn-outline btn-outline-md" className="w-[48%]"></Button>
                        </div>
                    }

                    <div className="flex flex-col gap-[8px] pt-[12px] border-solid border-t-[1px] border-[var(--line)]">
                        {!isSoldOut && <DeliveryCheck></DeliveryCheck>}
                        {freeFrom!==null && <p className="text-muted-sm regular-weight">{freeFrom===0 ? 'Free delivery on every order' : `Free delivery on all orders over ₹${freeFrom}`}</p>}
                    </div>
                </div>
            </div>

            <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="container card flex items-stretch gap-[30px] max-lg:gap-[24px] max-md:flex-col mt-[30px] p-[24px] max-sm:p-[16px]">
                {hasImages &&
                    <div className="w-[45%] max-md:w-[100%] flex gap-[16px] max-sm:gap-[10px]">
                        {visibleImages.map((image)=>(
                            <Button key={image} onClick={()=>handleImage(image)} title="Show this image" variant={image===shownImage ? 'thumb-btn thumb-btn-active' : 'thumb-btn'} className="w-[31%] overflow-hidden flex flex-col"><img src={image} alt={item.title} className="flex-1 w-[100%] aspect-square object-cover"></img></Button>
                        ))}
                        {hasMoreImages &&
                            <Link to={`/sample-image/${item._id}`} state={item.images} title="More images" className="w-[31%] aspect-square cursor-pointer bg-[var(--tint)] rounded-[24px] flex justify-center items-center"><span className="whitespace-pre-line text-[length:16px] font-satoshi font-extrabold text-[var(--muted)]">{`See\nMore+`}</span></Link>
                        }
                    </div>
                }

                <div className={`flex flex-col justify-between gap-[16px] ${hasImages ? 'delivery-panel' : 'w-[100%]'}`}>
                    <p className="text-[length:var(--h3-size)] leading-[calc(var(--h3-size)+4px)] font-semibold text-[color:var(--ink)]">Delivery Options</p>
                    <div className="flex flex-wrap justify-between gap-y-[20px] pl-[20px] max-sm:pl-[12px]">
                        {[{icon:'fa-truck-fast' , label:'Delivery Time' , content:productExtra.shippingInformation || defaultShipping} , {icon:'fa-money-bill-wave' , label:'Payment' , content:'Cash on Delivery Available'} , {icon:'fa-rotate-left' , label:'Returns' , content:productExtra.returnPolicy || defaultReturnPolicy} , {icon:'fa-shield-halved' , label:'Warranty' , content:productExtra.warrantyInformation || defaultWarranty}].map((fact)=>(
                            <div key={fact.label} className={`flex items-center gap-[12px] ${hasImages ? 'w-[48%]' : 'max-md:w-[48%]'}`}>
                                <i className={`fa-solid ${fact.icon} text-[length:var(--h3-size)] leading-[calc(var(--h3-size)+4px)] text-[color:var(--ink)]`}></i>
                                <div className="flex flex-col gap-[4px] overflow-hidden"><p className="text-[length:var(--label-size)] leading-[calc(var(--label-size)+4px)] font-semibold text-[color:var(--ink)]">{fact.label}</p><p className="text-[length:var(--text-muted-sm-size)] leading-[calc(var(--text-muted-sm-size)+4px)] font-[400] text-[color:var(--muted)] wrap-anywhere">{fact.content}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {zoomModal && <ImageModal img={shownImage} alt={item.title} onClose={()=>setZoomModal(false)}></ImageModal>}
            {shareModal && <ShareModal url={window.location.href} text={`Check out ${item.title} for ₹${exactRupees(actualPrice)}`} onClose={()=>setShareModal(false)}></ShareModal>}
        </section>
    )
}
