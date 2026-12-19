import type {DeliveryEstimate} from '../interfaces/types.ts'

// the server's window written like Tue 22 - Wed 23 Dec , the month shows once when both days share it
export function estimateRange(estimate:DeliveryEstimate){
    const first = new Date(estimate.earliest);
    const last = new Date(estimate.latest);
    const isSameMonth = first.getMonth()===last.getMonth();
    const firstText = first.toLocaleDateString('en-GB' , isSameMonth ? {weekday:'short' , day:'numeric'} : {weekday:'short' , day:'numeric' , month:'short'});
    const lastText = last.toLocaleDateString('en-GB' , {weekday:'short' , day:'numeric' , month:'short'});
    return `${firstText} - ${lastText}`;
}
