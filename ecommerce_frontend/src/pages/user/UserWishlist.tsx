import {Link , useNavigate} from 'react-router'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {reorderItems} from '../../store/asyncThunk/cartThunk.ts'
import {SpecialProductCard} from '../../components/card/SpecialProductCard.tsx'
import {SpecialProductCardSkeleton} from '../../components/card/SpecialProductCardSkeleton.tsx'
import {Button} from '../../components/common/Button.tsx'

export function UserWishlist(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const wishlist = useSelector((state:RootState)=>state.wishlist);
    const token = useSelector((state:RootState)=>state.auth.accessToken);
    const {items:cart , isReordering} = useSelector((state:RootState)=>state.cart);
    // only what can be bought and is not in the cart already moves
    const movable = wishlist.items.filter((product)=>(product.stock ?? 0) > 0 && !cart.some((item)=>item.productId===product._id));

    // one of each saved product goes in , the cart opens when something was added
    async function handleMoveAll(){
        try{
            const result = await dispatch(reorderItems({items:movable.map((product)=>({product:product._id , title:product.title , image:product.images[0] ?? '' , price:product.price , quantity:1})) , token:token ?? ''})).unwrap();
            if(result.added > 0){
                navigate('/cart');
            }
        }
        catch{
            // the thunk already showed the toast
        }
    }

    return(
        <div className="card overflow-hidden">
            <div className="card-head">
                <div>
                    <h3 className="panel-title">Wishlist</h3>
                    <p className="row-meta mt-[2px]">{wishlist.items.length} saved {wishlist.items.length===1 ? 'item' : 'items'}</p>
                </div>
                {movable.length > 1 && <Button onClick={handleMoveAll} isDisabled={isReordering} icon="fa-solid fa-cart-shopping" label={`Move all to cart (${movable.length})`} variant="profile-edit" className="disabled:opacity-40"></Button>}
            </div>

            {wishlist.loading && wishlist.items.length===0 ?
                <div className="flex flex-wrap gap-[20px] max-sm:justify-between max-sm:gap-x-[0px] p-[24px]">
                    {Array.from({length:3}).map((_ , i)=>(<SpecialProductCardSkeleton key={i}></SpecialProductCardSkeleton>))}
                </div> :

                wishlist.items.length===0 ?
                <div className="flex flex-col items-center gap-[8px] py-[30px] px-[24px] text-center">
                    <i className="fa-solid fa-heart text-[32px] text-[var(--muted-soft)]"></i>
                    <p className="label">No saved items yet</p>
                    <p className="text-muted-sm">Tap the heart on a product to save it here</p>
                    <Link to="/" className="btn-outline mt-[8px]">Continue shopping</Link>
                </div> :

                <div className="flex flex-wrap gap-[20px] max-sm:justify-between max-sm:gap-x-[0px] p-[24px] max-[360px]:p-[12px]">
                    {wishlist.items.map((product)=>(
                        <SpecialProductCard key={product._id} _id={product._id} slug={product.slug} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} isRating={false} isWishlist={true}></SpecialProductCard>
                    ))}
                </div>
            }
        </div>
    )
}
