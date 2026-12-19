import type {Order , ReturnEstimate , ReturnPicks} from '../interfaces/types.ts'

// the same sum the server does : the picked lines , less their share of the promo and points , plus the fee on a full return the shop caused
export function returnEstimate(order:Order , picks:ReturnPicks , reason:string){
    const lines = order.items.reduce((sum , item)=>sum + item.price * (picks[item.product] ?? 0) , 0);
    const orderLines = order.items.reduce((sum , item)=>sum + item.price * item.quantity , 0);
    const taken = (order.discount ?? 0) + (order.pointsDiscount ?? 0);
    const share = orderLines > 0 ? taken * (lines / orderLines) : 0;
    const isFull = order.items.every((item)=>picks[item.product]===item.quantity);
    const fee = isFull && (reason==='damaged' || reason==='wrong_item') ? order.deliveryFee ?? 0 : 0;
    const estimate: ReturnEstimate = {lines , share , fee , refund:lines > 0 ? Math.max(0 , lines - share + fee) : 0};
    return estimate;
}
