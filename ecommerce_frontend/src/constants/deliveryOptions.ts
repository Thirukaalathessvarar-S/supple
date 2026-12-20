import type {DeliveryChoice} from '../interfaces/types.ts'

// the same fee and days as the backend , the server still decides what is charged
export const deliveryOptions: DeliveryChoice[] = [
    {value:'standard' , label:'Standard delivery' , hint:'Regular shipment' , fee:40 , days:4 , isOffered:true},
    {value:'free' , label:'Free' , hint:'Regular shipment' , fee:0 , days:4 , isOffered:false},
    {value:'fast' , label:'Fast Delivery' , hint:'Get your delivery as soon as possible' , fee:30 , days:2 , isOffered:false}
]
