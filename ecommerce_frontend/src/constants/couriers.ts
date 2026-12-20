import type {CourierLink} from '../interfaces/types.ts'

// each courier's own tracking page , checked on Dec 20 2026
// {number} takes the tracking number where the page reads it from its address , the rest show the number with a copy button
// a courier not in this list shows its tracking number with no link
export const courierLinks: CourierLink[] = [
    {name:'delhivery' , url:'https://www.delhivery.com/tracking'},
    {name:'xpressbees' , url:'https://www.xpressbees.com/shipment/tracking?awbNo={number}'},
    {name:'ekart' , url:'https://ekartlogistics.com/shipmenttrack/{number}'},
    {name:'shadowfax' , url:'https://www.shadowfax.in/track'},
    {name:'blue dart' , url:'https://www.bluedart.com/tracking'},
    {name:'bluedart' , url:'https://www.bluedart.com/tracking'},
    {name:'dtdc' , url:'https://www.dtdc.com/track-your-shipment/'},
    {name:'india post' , url:'https://www.indiapost.gov.in/#home-banner'},
];
