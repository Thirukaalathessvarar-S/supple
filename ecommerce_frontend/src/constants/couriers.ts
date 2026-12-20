import type {CourierLink} from '../interfaces/types.ts'

// each courier's own tracking page , {number} takes the tracking number where the page reads it from its address
// a courier not in this list shows its tracking number with no link
export const courierLinks: CourierLink[] = [
    {name:'delhivery' , url:'https://www.delhivery.com/track/package/{number}'},
    {name:'xpressbees' , url:'https://www.xpressbees.com/shipment/tracking?awbNo={number}'},
    {name:'ekart' , url:'https://ekartlogistics.com/shipmenttrack/{number}'},
    {name:'shadowfax' , url:'https://tracker.shadowfax.in/#/track/{number}'},
    {name:'blue dart' , url:'https://www.bluedart.com/tracking'},
    {name:'bluedart' , url:'https://www.bluedart.com/tracking'},
    {name:'dtdc' , url:'https://www.dtdc.in/tracking.asp'},
    {name:'india post' , url:'https://www.indiapost.gov.in/'},
];
