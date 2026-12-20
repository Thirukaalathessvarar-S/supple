import type {OrderStatusOptions , SelectOption} from '../interfaces/types.ts'

export const orderStatusOptions: OrderStatusOptions = {
    placed:{label:'In Progress' , icon:'bi-box-seam' , tone:'order-history-status'},
    packed:{label:'Packed' , icon:'bi-box2' , tone:'order-history-status'},
    shipped:{label:'Shipped' , icon:'bi-truck' , tone:'order-history-status'},
    out_for_delivery:{label:'Out for delivery' , icon:'bi-geo-alt' , tone:'order-history-status'},
    delivered:{label:'Delivered' , icon:'bi-check2' , tone:'order-history-status-done'},
    cancelled:{label:'Cancelled' , icon:'bi-exclamation-triangle' , tone:'order-history-status-cancelled'},
};

// the shopper's order lists filter by these , all first
export const orderStatusFilter: SelectOption[] = [
    {value:'' , label:'All orders'},
    {value:'placed' , label:'In Progress'},
    {value:'packed' , label:'Packed'},
    {value:'shipped' , label:'Shipped'},
    {value:'out_for_delivery' , label:'Out for delivery'},
    {value:'delivered' , label:'Delivered'},
    {value:'cancelled' , label:'Cancelled'},
];
