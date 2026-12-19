// 3 Dec , 2:19 pm , used by the bell panel and the notifications page
export function notificationTime(date:string){
    return new Date(date).toLocaleString('en-in' , {day:'numeric' , month:'short' , hour:'numeric' , minute:'2-digit'});
}
