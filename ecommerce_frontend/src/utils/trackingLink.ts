import {courierLinks} from '../constants/couriers.ts'

// the courier we know from what the admin typed , undefined when it is not in the list
function findCourier(courier:string | undefined){
    const name = (courier ?? '').trim().toLowerCase();
    return courierLinks.find((link)=>name.includes(link.name));
}

// the courier's tracking page for this parcel , empty when the courier is not one we know or there is no number
export function trackingLink(courier:string | undefined , trackingNumber:string | undefined){
    const found = findCourier(courier);
    const number = (trackingNumber ?? '').trim();
    if(!found || number===''){
        return '';
    }
    return found.url.replace('{number}' , encodeURIComponent(number));
}

// true when the courier's page can't take the number in its address , so the shopper copies it and types it there
export function needsCopy(courier:string | undefined , trackingNumber:string | undefined){
    const found = findCourier(courier);
    return trackingLink(courier , trackingNumber)!=='' && !found?.url.includes('{number}');
}
