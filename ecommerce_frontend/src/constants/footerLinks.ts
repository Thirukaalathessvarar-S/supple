import type {FooterGroup} from '../interfaces/types.ts'

// every link goes to a page that exists , the shop links open a category , the rest open the shopper's own pages
export const footerGroups: FooterGroup[] = [
    {title:'Shop' , links:[
        {label:'Fragrances' , to:'/special/fragrances'},
        {label:'Beauty' , to:'/special/beautys'},
        {label:'Furniture' , to:'/special/furniture'},
        {label:'Groceries' , to:'/special/groceries'},
    ]},
    {title:'My account' , links:[
        {label:'Dashboard' , to:'/user'},
        {label:'Wishlist' , to:'/user?tab=wishlist'},
        {label:'Saved addresses' , to:'/user?tab=addresses'},
        {label:'Profile' , to:'/user?tab=profile'},
    ]},
    {title:'Orders and help' , links:[
        {label:'Track your order' , to:'/order'},
        {label:'My cart' , to:'/cart'},
        {label:'Notifications' , to:'/user?tab=notification'},
        {label:'Forgot password' , to:'/forgot-password' , isGuestOnly:true},
    ]},
];
