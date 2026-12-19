import type {Order} from '../interfaces/types.ts'
import {returnWindowDays} from '../constants/returnOptions.ts'

// true while a delivered order is inside its return window , the server checks it again on send
export function isReturnOpen(order:Order){
    const deliveredAt = order.deliveredAt ?? order.updatedAt;
    if(order.status!=='delivered' || !deliveredAt){
        return false;
    }
    return Date.now() <= new Date(deliveredAt).getTime() + returnWindowDays * 24 * 60 * 60 * 1000;
}
