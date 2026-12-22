import {Link} from 'react-router'
import type {NotificationRowProps} from '../../interfaces/types.ts'
import {notificationTime} from '../../utils/notificationTime.ts'
import {cardImage} from '../../utils/cardImage.ts'
import {wholeRupees} from '../../utils/rupees.ts'

export function NotificationRow({note} : NotificationRowProps){
    const product = note.product;
    const isOrderNote = note.type==='order' || note.type==='return';
    // same rounding as the cart : 799 with 10 off is 719.1
    const price = product ? Math.round(product.price * (100 - (product.discount ?? 0))) / 100 : 0;
    // a back in stock alert for a product that sold out again would say both at once , so it says what is true now
    const isSoldOutAgain = note.type==='restock' && product!==null && product!==undefined && product.stock===0;

    return(
        <Link to={product ? `/product/${product._id}` : isOrderNote ? (note.order ? `/order?id=${note.order}` : '/order') : '/user?tab=notification'} title={product ? 'See this product' : isOrderNote ? 'See your order' : 'Notification'} className={`order-row group ${note.read ? '' : 'bg-[var(--tint)]'}`}>
            <p className="w-[16%] max-sm:hidden shrink-0 row-meta">{notificationTime(note.createdAt)}</p>
            {/* the icon tile is the same box as a product picture , so every message starts at one line */}
            {product ?
                <img src={cardImage(product.images[0])} alt={product.title} className="max-w-[56px] w-[100%] shrink-0 aspect-square object-cover rounded-[8px] bg-[var(--tint)]"></img> :
                <span className="max-w-[56px] w-[100%] shrink-0 aspect-square flex items-center justify-center rounded-[8px] bg-[var(--bg-soft)] text-[var(--muted)]"><i className={`fa-solid fa-fw ${note.type==='return' ? 'fa-rotate-left' : isOrderNote ? 'fa-box' : 'fa-bell'}`}></i></span>
            }
            <div className="flex-1 flex flex-col gap-[2px] overflow-hidden">
                <p className="label wrap-anywhere">{isSoldOutAgain ? `${product.title} sold out again` : note.message}</p>
                {product ?
                    <p className="row-meta">{isSoldOutAgain ? 'Tap Notify me on the product to hear when it is back' : `₹${wholeRupees(price)} now • ${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}`}</p> :
                    <p className="row-meta">{isOrderNote ? (note.type==='return' ? 'Return update' : 'Order update') : 'This product is no longer available'}</p>
                }
                <p className="row-meta hidden max-sm:block">{notificationTime(note.createdAt)}</p>
            </div>
            {(product || isOrderNote) && <span className="max-sm:hidden shrink-0 panel-link panel-link-row text-nowrap">{product ? 'View product' : 'View order'}</span>}
        </Link>
    )
}
