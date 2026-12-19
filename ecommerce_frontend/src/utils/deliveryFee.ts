import type {DeliveryChoice} from '../interfaces/types.ts'

// the fee for this order , the server works out the same number when the order is placed
// freeFrom is the admin's amount , null until it is loaded , so nothing shows free by mistake
export function deliveryFeeFor(choice:DeliveryChoice , amount:number , freeFrom:number | null){
    if(choice.isOffered && freeFrom!==null && amount >= freeFrom){
        return 0;
    }
    return choice.fee;
}
