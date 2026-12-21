import {useNavigate} from 'react-router'
import type {CartItemProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {wholeRupees} from '../../utils/rupees.ts'

// one cart row , product , price , quantity , subtotal and remove , a sold out row is faded and not counted
export function CartItem({productId , image , title , price , quantity , stock , isSaving , onAdd , onMinus , onRemove} : CartItemProps){
    const navigate = useNavigate();
    const isUnavailable = stock===0;

    return(
        <div onClick={()=>navigate(`/product/${productId}?qty=${quantity}`)} title="View product" className="cart-table-row">
            <div className="w-[42%] max-lg:w-[100%] flex items-center gap-[16px] max-sm:gap-[12px] pr-[16px] max-lg:pr-[0px]">
                <div className={isUnavailable ? 'cart-table-img opacity-50' : 'cart-table-img'}>
                    <img src={image} alt={title} className="block w-[100%] aspect-square object-contain"></img>
                </div>
                <div className="flex flex-col gap-[6px] overflow-hidden">
                    <p className="cart-item-title truncate" title={title}>{title}</p>
                    {/* the price column is hidden below 1024px , so the row says the price of one */}
                    <p className="hidden max-lg:block text-muted-sm">₹ {wholeRupees(price)} each</p>
                    {quantity >= stock && <p className="red-text">{isUnavailable ? 'Currently unavailable' : `Only ${stock} left in stock`}</p>}
                </div>
            </div>

            <p className="w-[14%] max-lg:hidden cart-item-price">₹ {wholeRupees(price)}</p>

            {/* the buttons change the cart , they do not open the product */}
            <div onClick={(event)=>event.stopPropagation()} className="w-[22%] max-lg:w-auto">
                <div className="cart-table-qty">
                    <Button onClick={onMinus} isDisabled={isSaving} title="Remove one" label="-" variant="qty-btn-sm"></Button>
                    <p className="cart-item-title">{quantity}</p>
                    <Button onClick={onAdd} isDisabled={isSaving || quantity >= stock} title="Add one" label="+" variant="qty-btn-sm"></Button>
                </div>
            </div>

            <p className={isUnavailable ? 'w-[14%] max-lg:w-auto max-lg:ml-auto price-was' : 'w-[14%] max-lg:w-auto max-lg:ml-auto cart-item-price'}>₹ {wholeRupees(price * quantity)}</p>

            <div onClick={(event)=>event.stopPropagation()} className="w-[8%] max-lg:w-auto flex justify-end">
                <Button onClick={onRemove} isDisabled={isSaving} title="Remove" icon="fa-regular fa-trash-can" variant="btn-icon" className="disabled:opacity-40"></Button>
            </div>
        </div>
    )
}
