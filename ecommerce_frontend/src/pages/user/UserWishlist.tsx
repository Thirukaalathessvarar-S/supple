import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {SpecialProductCard} from '../../components/card/SpecialProductCard.tsx'
import {SpecialProductCardSkeleton} from '../../components/card/SpecialProductCardSkeleton.tsx'

export function UserWishlist(){
    const wishlist = useSelector((state:RootState)=>state.wishlist);

    return(
        <div className="card overflow-hidden">
            <div className="card-head">
                <div>
                    <h3 className="panel-title">Wishlist</h3>
                    <p className="row-meta mt-[2px]">{wishlist.items.length} saved {wishlist.items.length===1 ? 'item' : 'items'}</p>
                </div>
            </div>

            {wishlist.loading && wishlist.items.length===0 ?
                <div className="flex flex-wrap gap-[20px] p-[24px]">
                    {Array.from({length:3}).map((_ , i)=>(<SpecialProductCardSkeleton key={i}></SpecialProductCardSkeleton>))}
                </div> :

                wishlist.items.length===0 ?
                <div className="flex flex-col items-center gap-[8px] py-[30px] px-[24px] text-center">
                    <i className="fa-solid fa-heart text-[32px] text-[var(--muted-soft)]"></i>
                    <p className="label">No saved items yet</p>
                    <p className="text-muted-sm">Tap the heart on a product to save it here</p>
                    <Link to="/" className="btn-outline mt-[8px]">Continue shopping</Link>
                </div> :

                <div className="flex flex-wrap gap-[20px] p-[24px]">
                    {wishlist.items.map((product)=>(
                        <SpecialProductCard key={product._id} _id={product._id} title={product.title} price={product.price} category={product.category} rating={product.rating} reviews={product.reviews} discount={product.discount} images={product.images} stock={product.stock} isRating={false}></SpecialProductCard>
                    ))}
                </div>
            }
        </div>
    )
}
