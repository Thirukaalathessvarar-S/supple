import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {postLogin , postRegister , postAdminLogin , postLogout , postForgotPassword , postAdminForgotPassword , postResetPassword , putMyName , putMyPassword , postDeleteMe} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {addToCart} from './cartThunk.ts'
import {clearPendingAdd} from '../slice/cart/cartSlice.ts'
import {addToWishlist} from './wishlistThunk.ts'
import {clearPendingWishlist} from '../slice/wishlist/wishlistSlice.ts'
import type {CartState , WishlistState , Auth , AuthResponse , LoginBody , RegisterBody , ForgotPasswordQuery , ForgotPasswordResponse , ResetPasswordBody , MyNameResponse , MyPasswordResponse , UsernameQuery , PasswordQuery , PasswordSaveError , DeleteMeQuery , DeleteMeResponse} from '../../interfaces/types.ts'

export const EXPIRED_LINK = 'This link is invalid or has expired';

// all three answer with the same shape , so the session is built in one place
function toAuth(response:AuthResponse , isAdmin:boolean): Auth{
    const user = response.data.user;
    return {
        username:user.name,
        email:user.email,
        password:'',
        role:user.role,
        accessToken:response.data.accessToken,
        refreshToken:response.data.refreshToken,
        isAdmin:isAdmin
    };
}

// add to cart or the heart was tapped before login , both are finished now and forgotten
const finishPending = createAsyncThunk<void , string>('auth/finishPending' , async (token , {getState , dispatch})=>{
    const state = getState() as {cart:CartState , wishlist:WishlistState};
    const cartItem = state.cart.pendingAdd;
    const wishlistId = state.wishlist.pendingId;
    if(cartItem){
        dispatch(clearPendingAdd());
        await dispatch(addToCart({productId:cartItem.productId , quantity:cartItem.quantity , token}));
    }
    if(wishlistId!==''){
        dispatch(clearPendingWishlist());
        await dispatch(addToWishlist({productId:wishlistId , token}));
    }
})

// a failure shows the backend's message in a toast , the form only moves on when it is 'saved'
export const loginUser = createAsyncThunk<Auth , LoginBody , {rejectValue:string}>('auth/loginUser' , async (body , {getState , dispatch , rejectWithValue})=>{
    try{
        const auth = toAuth(await postLogin(body) , false);
        toast.success('Logged in successfully');
        await dispatch(finishPending(auth.accessToken ?? ''));
        return auth;
    }
    catch(err){
        const message = errorMessage(err , 'email or password is incorrect');
        toast.error(message);
        return rejectWithValue(message);
    }
})

export const registerUser = createAsyncThunk<Auth , RegisterBody , {rejectValue:string}>('auth/registerUser' , async (body , {getState , dispatch , rejectWithValue})=>{
    try{
        const auth = toAuth(await postRegister(body) , false);
        toast.success('Registered successfully');
        await dispatch(finishPending(auth.accessToken ?? ''));
        return auth;
    }
    catch(err){
        const message = errorMessage(err , 'could not register , this email may already be used');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// only this login sets isAdmin , the backend answers 403 'Admins only' for a shop account
export const loginAdmin = createAsyncThunk<Auth , LoginBody , {rejectValue:string}>('auth/loginAdmin' , async (body , {rejectWithValue})=>{
    try{
        const auth = toAuth(await postAdminLogin(body) , true);
        toast.success('signed in');
        return auth;
    }
    catch(err){
        const message = errorMessage(err , 'email or password is incorrect');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// the server forgets the refresh token , the local sign out happens even if this call fails , so it is never unwrapped
export const logoutUser = createAsyncThunk<void , string , {rejectValue:string}>('auth/logoutUser' , async (refreshToken , {rejectWithValue})=>{
    try{
        await postLogout({refreshToken});
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not log out on the server'));
    }
})

export const changeUsername = createAsyncThunk<MyNameResponse , UsernameQuery , {rejectValue:string}>('auth/changeUsername' , async (query , {rejectWithValue})=>{
    try{
        const data = await putMyName({name:query.name} , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not update the username');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// the old refresh token is revoked , the answer carries the new pair
// the same password shows under the box , any other refusal is a toast
export const changePassword = createAsyncThunk<MyPasswordResponse , PasswordQuery , {rejectValue:PasswordSaveError}>('auth/changePassword' , async (query , {rejectWithValue})=>{
    try{
        const data = await putMyPassword(query.body , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not update the password');
        const isSamePassword = message==='New password must be different from the current one';
        const isWrongCurrent = message==='Current password is incorrect';
        if(!isSamePassword && !isWrongCurrent){
            toast.error(message);
        }
        return rejectWithValue({message , isSamePassword , isWrongCurrent});
    }
})

// the answer is the same for a known and an unknown email , so the page never says if the account exists
export const sendResetLink = createAsyncThunk<ForgotPasswordResponse , ForgotPasswordQuery , {rejectValue:string}>('auth/sendResetLink' , async (query , {rejectWithValue})=>{
    try{
        return query.isAdmin ? await postAdminForgotPassword({email:query.email}) : await postForgotPassword({email:query.email});
    }
    catch(err){
        const message = errorMessage(err , 'could not send the link , try again');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// a used or expired link comes back as a 400 , the page shows its own 'link expired' panel for that one
export const resetPassword = createAsyncThunk<ForgotPasswordResponse , ResetPasswordBody , {rejectValue:string}>('auth/resetPassword' , async (body , {rejectWithValue})=>{
    try{
        const data = await postResetPassword(body);
        toast.success('Password changed , please log in');
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not change the password , try again');
        if(message!==EXPIRED_LINK){
            toast.error(message);
        }
        return rejectWithValue(message);
    }
})

// the message shows in the delete window , a wrong password or an order on its way keeps the account
export const deleteAccount = createAsyncThunk<DeleteMeResponse , DeleteMeQuery , {rejectValue:string}>('auth/deleteAccount' , async (query , {rejectWithValue})=>{
    try{
        const data = await postDeleteMe(query.body , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the account'));
    }
})
