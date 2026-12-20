import { configureStore } from '@reduxjs/toolkit'
import productReducer from './slice/product/productSlice'
import cartReducer from './slice/cart/cartSlice'
import authReducer from './slice/auth/authSlice'
import adminAuthReducer from './slice/adminAuth/adminAuthSlice'
import orderReducer from './slice/order/orderSlice'
import adminProductReducer from './slice/adminProduct/adminProductSlice'
import adminProductPageReducer from './slice/adminProductPage/adminProductPageSlice'
import categoryReducer from './slice/category/categorySlice'
import reviewReducer from './slice/review/reviewSlice'
import adminOrderReducer from './slice/adminOrder/adminOrderSlice'
import bannerReducer from './slice/banner/bannerSlice'
import addressReducer from './slice/address/addressSlice'
import homeProductReducer from './slice/homeProduct/homeProductSlice'
import wishlistReducer from './slice/wishlist/wishlistSlice'
import notificationReducer from './slice/notification/notificationSlice'
import promoReducer from './slice/promo/promoSlice'
import productDetailReducer from './slice/productDetail/productDetailSlice'
import dashboardReducer from './slice/dashboard/dashboardSlice'
import accountReducer from './slice/account/accountSlice'
import shopperNotificationReducer from './slice/shopperNotification/shopperNotificationSlice'
import stockAlertReducer from './slice/stockAlert/stockAlertSlice'
import settingReducer from './slice/setting/settingSlice'
import saleReducer from './slice/sale/saleSlice'
import showcaseReducer from './slice/showcase/showcaseSlice'
import {addUser , updateTokens , clearUser} from './slice/auth/authSlice'
import {addAdmin , updateAdminTokens , clearAdmin} from './slice/adminAuth/adminAuthSlice'
import testimonialReducer from './slice/testimonial/testimonialSlice'
import customerReducer from './slice/customer/customerSlice'
import shippingExperienceReducer from './slice/shippingExperience/shippingExperienceSlice'
import returnRequestReducer from './slice/returnRequest/returnRequestSlice'
import deliveryEstimateReducer from './slice/deliveryEstimate/deliveryEstimateSlice'
import {setupAuthRefresh} from '../helpers/api_client'
import type {Auth} from '../interfaces/types'

export const store = configureStore({
  reducer: {
    product:productReducer,
    cart:cartReducer,
    auth:authReducer,
    adminAuth:adminAuthReducer,
    order:orderReducer,
    adminProduct:adminProductReducer,
    adminProductPage:adminProductPageReducer,
    category:categoryReducer,
    review:reviewReducer,
    adminOrder:adminOrderReducer,
    banner:bannerReducer,
    address:addressReducer,
    homeProduct:homeProductReducer,
    wishlist:wishlistReducer,
    notification:notificationReducer,
    promo:promoReducer,
    productDetail:productDetailReducer,
    dashboard:dashboardReducer,
    account:accountReducer,
    shopperNotification:shopperNotificationReducer,
    stockAlert:stockAlertReducer,
    setting:settingReducer,
    sale:saleReducer,
    showcase:showcaseReducer,
    testimonial:testimonialReducer,
    customer:customerReducer,
    shippingExperience:shippingExperienceReducer,
    returnRequest:returnRequestReducer,
    deliveryEstimate:deliveryEstimateReducer
  },
})

// /admin pages use the admin session , every other page the shopper one
function isAdminPage(){
  return window.location.pathname.startsWith('/admin');
}

// lets the api client renew an expired access token , or sign out when the refresh token is dead too
setupAuthRefresh({
  getAccessToken:()=>(isAdminPage() ? store.getState().adminAuth.accessToken : store.getState().auth.accessToken) ?? '',
  getRefreshToken:()=>(isAdminPage() ? store.getState().adminAuth.refreshToken : store.getState().auth.refreshToken) ?? '',
  saveTokens:(tokens)=>{
    store.dispatch(isAdminPage() ? updateAdminTokens(tokens) : updateTokens(tokens));
  },
  signOut:()=>{
    if(isAdminPage()){
      store.dispatch(clearAdmin());
      window.location.assign('/admin/login');
    }
    else{
      store.dispatch(clearUser());
      window.location.assign('/login');
    }
  }
})

// another tab signed in , signed out or renewed its tokens , this tab follows without a reload
// the browser only tells the other tabs , so the save below never comes back here
function readSession(value:string | null): Auth | null {
  try{
    return JSON.parse(value ?? '');
  }
  catch{
    return null;
  }
}

window.addEventListener('storage' , (event)=>{
  if(event.key!=='user' && event.key!=='admin'){
    return;
  }
  const session = readSession(event.newValue);
  if(event.key==='user'){
    store.dispatch(session?.accessToken ? addUser(session) : clearUser());
  }
  else{
    store.dispatch(session?.accessToken ? addAdmin(session) : clearAdmin());
  }
})

let lastAuth = store.getState().auth;
let lastAdmin = store.getState().adminAuth;
let lastPromo = store.getState().order.promo;
store.subscribe(()=>{
  const {auth , adminAuth , order} = store.getState();

  try{
    if(auth!==lastAuth){
      lastAuth = auth;
      localStorage.setItem('user' , JSON.stringify({...lastAuth , password:''}));    // never keep the password
    }
    if(adminAuth!==lastAdmin){
      lastAdmin = adminAuth;
      localStorage.setItem('admin' , JSON.stringify({...lastAdmin , password:''}));
    }
    // the applied promo code survives a refresh , null when there is none
    if(order.promo!==lastPromo){
      lastPromo = order.promo;
      localStorage.setItem('promo' , JSON.stringify(lastPromo));
    }
  }
  catch{

  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
