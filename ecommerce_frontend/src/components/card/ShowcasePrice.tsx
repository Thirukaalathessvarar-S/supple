import type {ShowcasePriceProps} from '../../interfaces/types.ts'
import {exactRupees} from '../../utils/rupees.ts'

// a tile that opens one product shows what it costs today , a category tile shows no price
export function ShowcasePrice({tile , isLight = false} : ShowcasePriceProps){
    if(!tile){
        return null;
    }
    const price = Math.round(tile.price * (100 - tile.discount) / 100);
    return(
        <p className={isLight ? 'showcase-price showcase-price-light' : 'showcase-price'}>₹{exactRupees(price)}{tile.discount > 0 && <span className="showcase-price-was">₹{exactRupees(tile.price)}</span>}</p>
    )
}
