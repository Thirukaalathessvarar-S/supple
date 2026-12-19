import type {NotificationProduct , PricedProduct} from '../interfaces/types.ts'

// a pushed restock or price drop carries the product as it is now , so a loaded copy takes its price and stock
export function applyProductChange(product:PricedProduct | null | undefined , change:NotificationProduct){
    if(!product || product._id!==change._id){
        return;
    }
    product.price = change.price;
    product.discount = change.discount;
    product.stock = change.stock;
}
