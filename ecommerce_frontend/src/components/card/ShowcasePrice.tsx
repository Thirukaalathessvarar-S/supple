import type {ShowcasePriceProps} from '../../interfaces/types.ts'
import {exactRupees} from '../../utils/rupees.ts'

// a tile that opens one product shows what it costs today , a category tile shows no price
export function ShowcasePrice({product , isLight = false} : ShowcasePriceProps){
    if(!product){
        return null;
    }
    const price = Math.round(product.price * (100 - (product.discount ?? 0)) / 100);
    return(
        <p className={isLight ? 'showcase-price showcase-price-light' : 'showcase-price'}>₹{exactRupees(price)}{(product.discount ?? 0) > 0 && <span className="showcase-price-was">₹{exactRupees(product.price)}</span>}</p>
    )
}
