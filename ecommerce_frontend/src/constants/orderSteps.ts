import type {OrderStatus} from '../interfaces/types.ts'

// the way an order goes , packed and out for delivery can be skipped by the store
export const orderSteps: OrderStatus[] = ['placed' , 'packed' , 'shipped' , 'out_for_delivery' , 'delivered']

// still on its way , not delivered and not cancelled
export const openOrderStatuses: OrderStatus[] = ['placed' , 'packed' , 'shipped' , 'out_for_delivery']

// waiting to leave the store , the admin's to ship count
export const toShipStatuses: OrderStatus[] = ['placed' , 'packed']

// the shopper can cancel until the parcel leaves with the courier , the same as the server
export const shopperCancelStatuses: OrderStatus[] = ['placed' , 'packed']

// the statuses each status can move to , the same as the server
export const nextOrderStatuses: {[status:string]:OrderStatus[]} = {
    placed:['packed' , 'shipped' , 'cancelled'],
    packed:['shipped' , 'cancelled'],
    shipped:['out_for_delivery' , 'delivered' , 'cancelled'],
    out_for_delivery:['delivered' , 'cancelled'],
    delivered:[],
    cancelled:[],
}
