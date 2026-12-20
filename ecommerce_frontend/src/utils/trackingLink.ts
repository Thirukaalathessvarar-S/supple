import {courierLinks} from '../constants/couriers.ts'

// the courier's tracking page for this parcel , empty when the courier is not one we know or there is no number
export function trackingLink(courier:string | undefined , trackingNumber:string | undefined){
    const name = (courier ?? '').trim().toLowerCase();
    const number = (trackingNumber ?? '').trim();
    const found = courierLinks.find((link)=>name.includes(link.name));
    if(!found || number===''){
        return '';
    }
    return found.url.replace('{number}' , encodeURIComponent(number));
}
