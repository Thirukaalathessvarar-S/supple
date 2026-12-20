import type {OrderStatusOptions , SelectOption} from '../interfaces/types.ts'

export const orderStatusOptions: OrderStatusOptions = {
    placed:{label:'In Progress' , icon:'bi-box-seam' , tone:'order-history-status'},
    shipped:{label:'Shipped' , icon:'bi-truck' , tone:'order-history-status'},
    delivered:{label:'Delivered' , icon:'bi-check2' , tone:'order-history-status-done'},
    cancelled:{label:'Cancelled' , icon:'bi-exclamation-triangle' , tone:'order-history-status-cancelled'},
};

// the shopper's order lists filter by these , all first
export const orderStatusFilter: SelectOption[] = [
    {value:'' , label:'All orders'},
    {value:'placed' , label:'In Progress'},
    {value:'shipped' , label:'Shipped'},
    {value:'delivered' , label:'Delivered'},
    {value:'cancelled' , label:'Cancelled'},
];
