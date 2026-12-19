import type {ShareLink} from '../interfaces/types.ts'
import {SHARE_WHATSAPP , SHARE_FACEBOOK , SHARE_X , SHARE_TELEGRAM , SHARE_LINKEDIN} from '../helpers/url_helper.ts'

export function getShareLinks(url:string , text:string){
    const link = encodeURIComponent(url);
    const message = encodeURIComponent(text);
    const links:ShareLink[] = [
        {label:'WhatsApp' , icon:'fa-brands fa-whatsapp' , href:`${SHARE_WHATSAPP}${message}%20${link}`},
        {label:'Facebook' , icon:'fa-brands fa-facebook-f' , href:`${SHARE_FACEBOOK}${link}`},
        {label:'X' , icon:'fa-brands fa-x-twitter' , href:`${SHARE_X}${link}&text=${message}`},
        {label:'Telegram' , icon:'fa-brands fa-telegram' , href:`${SHARE_TELEGRAM}${link}&text=${message}`},
        {label:'LinkedIn' , icon:'fa-brands fa-linkedin-in' , href:`${SHARE_LINKEDIN}${link}`},
        {label:'Email' , icon:'fa-solid fa-envelope' , href:`mailto:?subject=${message}&body=${link}`},
    ];
    return links;
}
