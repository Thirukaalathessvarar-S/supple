// the number shoppers and the store read , SUP-10234 , an order without one yet shows the last 6 characters of its id
export function orderLabel(order:{_id:string , orderNumber?:number | null}){
    return order.orderNumber ? `SUP-${order.orderNumber}` : order._id.slice(-6).toUpperCase();
}
