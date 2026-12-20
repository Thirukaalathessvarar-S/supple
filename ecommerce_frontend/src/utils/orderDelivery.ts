import type {Order} from '../interfaces/types.ts'
import {openOrderStatuses} from '../constants/orderSteps.ts'

// an order on its way whose promised day is over , the whole promised day still counts as on time
export function isLate(order:Order){
    if(!order.expectedDelivery || !openOrderStatuses.includes(order.status)){
        return false;
    }
    const promised = new Date(order.expectedDelivery);
    promised.setHours(23 , 59 , 59 , 999);
    return Date.now() > promised.getTime();
}

// Arrives by Dec 8 , or Delayed · was due Dec 8 once that day is over , empty when nothing is on its way
export function arrivalText(order:Order){
    if(!order.expectedDelivery || !openOrderStatuses.includes(order.status)){
        return '';
    }
    const day = new Date(order.expectedDelivery).toLocaleDateString('en-US' , {month:'short' , day:'numeric'});
    return isLate(order) ? `Delayed · was due ${day}` : `Arrives by ${day}`;
}
