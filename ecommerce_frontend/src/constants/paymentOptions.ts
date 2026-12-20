import type {PaymentOption} from '../interfaces/types.ts'

// upi first , then cash , then cards , the way most shoppers here pay
export const paymentOptions: PaymentOption[] = [
    {value:'upi' , label:'UPI' , hint:'Google Pay , PhonePe , Paytm or any UPI app' , icon:'fa-mobile-screen-button'},
    {value:'cod' , label:'Cash on Delivery' , hint:'Pay when your order arrives' , icon:'fa-money-bill-wave'},
    {value:'card' , label:'Credit or Debit Card' , hint:'Visa , Mastercard , RuPay' , icon:'fa-credit-card'},
];
