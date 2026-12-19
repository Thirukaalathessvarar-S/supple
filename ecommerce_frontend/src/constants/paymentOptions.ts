import type {PaymentOption} from '../interfaces/types.ts'

export const paymentOptions: PaymentOption[] = [
    {value:'card' , label:'Credit Card' , hint:'Visa , Mastercard , RuPay' , icon:'fa-credit-card'},
    {value:'upi' , label:'UPI' , hint:'Google Pay , PhonePe , Paytm or any UPI app' , icon:'fa-mobile-screen-button'},
    {value:'cod' , label:'Cash on Delivery' , hint:'Pay when your order arrives' , icon:'fa-money-bill-wave'},
];
