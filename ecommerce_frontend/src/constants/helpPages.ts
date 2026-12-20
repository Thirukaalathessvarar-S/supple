import type {HelpPage , HelpPageValues} from '../interfaces/types.ts'

// starter text for a small indian online store , the owner reads it and changes what does not fit before going live
// the amounts come from Settings , so they stay true when the admin changes them
export function helpPages(values:HelpPageValues): HelpPage[]{
    const rupees = (amount:number)=>`₹${amount.toLocaleString('en-in')}`;
    const freeLine = values.freeDeliveryFrom===null ? 'Some orders get free delivery , checkout shows when yours does.' : values.freeDeliveryFrom===0 ? 'Delivery is free on every order.' : `Delivery is free on orders of ${rupees(values.freeDeliveryFrom)} or more after any promo discount. Smaller orders pay ${rupees(values.deliveryFee)}.`;
    const codLine = values.codLimit > 0 ? `Cash on delivery is open to orders up to ${rupees(values.codLimit)}. Bigger orders are paid online.` : 'Cash on delivery is open to every order.';

    return [
        {slug:'about' , title:'About Supple' , intro:'Supple is a small online store for beauty , home and everyday picks , run from India.' , sections:[
            {heading:'What we sell' , text:'We keep a short list of products we are happy to stand behind , and we add more as we grow.'},
            {heading:'How we work' , text:'Every order is packed by hand and sent with a courier. You can follow it from your Orders page until it reaches you.'},
        ]},
        {slug:'contact' , title:'Contact us' , intro:'Write or call us about an order , a return or anything else. We answer on working days.' , sections:[
            {heading:'Phone and WhatsApp' , text:values.contactPhone!=='' ? `+91 ${values.contactPhone}` : 'Coming soon.'},
            {heading:'Email' , text:values.contactEmail!=='' ? values.contactEmail : 'Coming soon.'},
            {heading:'Address' , text:values.contactAddress!=='' ? values.contactAddress : 'Coming soon.'},
            {heading:'About an order' , text:'Open the order on your Orders page and use Need help , it sends us your order number so we can answer faster.'},
        ]},
        {slug:'shipping' , title:'Shipping' , intro:'Where we deliver , what it costs and how long it takes.' , sections:[
            {heading:'Where we deliver' , text:'We deliver across India to the pin codes checkout accepts.'},
            {heading:'What it costs' , text:freeLine},
            {heading:'How long it takes' , text:'Checkout shows the day your order should arrive , counted in working days from your pin code. Your Orders page shows each step , from packed to delivered , with the courier and tracking number once it ships.'},
            {heading:'Paying' , text:`UPI , cards and cash on delivery. ${codLine}`},
        ]},
        {slug:'returns' , title:'Returns and refunds' , intro:`You can return items within ${values.returnWindowDays} days of delivery.` , sections:[
            {heading:'How to return' , text:'Open the delivered order on your Orders page and press Return items. Pick the items and tell us why.'},
            {heading:'What happens next' , text:'Once we approve it , your order page shows the day a courier comes for the items , or the address to send them to.'},
            {heading:'What can not be returned' , text:'Opened beauty and personal care products , innerwear and items sold as final sale , for hygiene reasons.'},
            {heading:'Refunds' , text:'We refund once the items reach us. A damaged or wrong item also gets its delivery fee back when the whole order is returned. Promo and points shares are taken off the refund.'},
        ]},
        {slug:'privacy' , title:'Privacy policy' , intro:'What we keep about you and why.' , sections:[
            {heading:'What we keep' , text:'Your name , email , delivery addresses , phone number and orders. Passwords are stored scrambled , we can not read them.'},
            {heading:'Why we keep it' , text:'To deliver your orders , send order emails , answer your questions and keep your reward points.'},
            {heading:'Who sees it' , text:'Only Supple and the courier that delivers your parcel , who gets your name , address and phone. We do not sell your details.'},
            {heading:'Your choices' , text:'You can change your details in your account , and delete your account from your Profile once no order or return is in progress.'},
        ]},
        {slug:'terms' , title:'Terms of use' , intro:'The rules for shopping at Supple.' , sections:[
            {heading:'Orders' , text:'An order is accepted when we confirm it by email. If an item turns out to be out of stock , we cancel it and you pay nothing for it.'},
            {heading:'Prices' , text:'Prices are in rupees and include all taxes. The price you pay is the one shown at checkout.'},
            {heading:'Promo codes and points' , text:'Each code has its own rules and end date. Points have no cash value and can not be moved to another account.'},
            {heading:'Returns' , text:`Returns follow our returns page , within ${values.returnWindowDays} days of delivery.`},
        ]},
    ];
}
