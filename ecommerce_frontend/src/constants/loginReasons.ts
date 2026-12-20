import type {LoginReason} from '../interfaces/types.ts'

// the line under Welcome back says what signing in opens , so a shopper sent from the cart reads cart and not order
export const loginReasons: LoginReason[] = [
    {path:'/cart' , text:'Log in to see your cart'},
    {path:'/checkout' , text:'Log in to place your order'},
    {path:'/order' , text:'Log in to see your orders'},
    {path:'/user?tab=wishlist' , text:'Log in to see your wishlist'},
    {path:'/user?tab=notification' , text:'Log in to see your notifications'},
    {path:'/user' , text:'Log in to see your account'},
]

export const defaultLoginReason = 'Log in to your account';
