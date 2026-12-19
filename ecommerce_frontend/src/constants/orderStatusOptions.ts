import type {OrderStatusOptions} from '../interfaces/types.ts'

export const orderStatusOptions: OrderStatusOptions = {
    placed:{label:'In Progress' , icon:'bi-box-seam' , tone:'order-history-status'},
    shipped:{label:'Shipped' , icon:'bi-truck' , tone:'order-history-status'},
    delivered:{label:'Delivered' , icon:'bi-check2' , tone:'order-history-status-done'},
    cancelled:{label:'Canceled' , icon:'bi-exclamation-triangle' , tone:'order-history-status-cancelled'},
};
