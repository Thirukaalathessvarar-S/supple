import type {CancelReasonOption} from '../interfaces/types.ts'

// the same reasons the server accepts , the shopper reads the label on their order page
export const cancelReasons: CancelReasonOption[] = [
    {value:'out_of_stock' , label:'Out of stock'},
    {value:'not_reachable' , label:'We could not reach you'},
    {value:'address_issue' , label:'We could not deliver to this address'},
    {value:'payment_failed' , label:'The payment did not go through'},
    {value:'other' , label:'Other'},
];
