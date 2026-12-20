import {deliveryOptions} from '../constants/deliveryOptions.ts'
import {deliveryFeeFor} from './deliveryFee.ts'
import type {Cart , DeliveryOption} from '../interfaces/types.ts'

// the summary and the checkout bar add up the order the same way , with the backend's rounding
export function checkoutTotal(orderItems:Cart[] , delivery:DeliveryOption , discount:number , freeFrom:number | null , standardFee:number){
    const subtotal = orderItems.reduce((sum , item)=>sum + item.price * item.quantity , 0);
    const deliveryChoice = deliveryOptions.find((option)=>option.value===delivery) ?? deliveryOptions[0];
    const deliveryFee = deliveryFeeFor(deliveryChoice , Math.round((subtotal - discount) * 100) / 100 , freeFrom , standardFee);
    const total = Math.round((subtotal - discount + deliveryFee) * 100) / 100;
    return {subtotal , deliveryFee , total};
}
