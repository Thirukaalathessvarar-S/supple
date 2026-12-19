// Jul 24, at 3:30 PM , used by the order history list
export function orderDate(date:string){
    const day = new Date(date).toLocaleDateString('en-US' , {month:'short' , day:'numeric'});
    const time = new Date(date).toLocaleTimeString('en-US' , {hour:'numeric' , minute:'2-digit'});
    return `${day}, at ${time}`;
}
