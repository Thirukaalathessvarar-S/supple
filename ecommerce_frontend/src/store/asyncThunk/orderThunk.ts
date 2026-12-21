import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getOrders , getPoints , postOrder , putOrderCancel , postPromoCheck} from '../../helpers/backend_helper.ts'
import {fetchCart} from './cartThunk.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ApiError , Order , RewardPoints , PlaceOrderQuery , PlaceOrderError , PromoCheck , PromoCheckQuery , ItemQuery} from '../../interfaces/types.ts'

export const fetchOrders = createAsyncThunk<Order[] , string , {rejectValue:string}>('order/fetchOrders' , async (token , {rejectWithValue})=>{
    try{
        const data = await getOrders(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'orders could not load'));
    }
})

export const fetchPoints = createAsyncThunk<RewardPoints , string , {rejectValue:string}>('order/fetchPoints' , async (token , {rejectWithValue})=>{
    try{
        const data = await getPoints(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'reward points could not load'));
    }
})

// the ordered products left the cart , so it is loaded again
// a refused promo code is dropped with its own message , any other failure gets one message
export const placeOrder = createAsyncThunk<void , PlaceOrderQuery , {rejectValue:PlaceOrderError}>('order/placeOrder' , async (query , {dispatch , rejectWithValue})=>{
    try{
        const placed = await postOrder(query.body , query.token);
        dispatch(fetchCart(query.token));
        const points = placed.data?.pointsEarned ?? 0;
        // the points are pending until the order is delivered
        toast.success(points > 0 ? `order placed , +${points} ${points===1 ? 'point' : 'points'} coming your way` : 'order placed');
    }
    catch(err){
        const message = errorMessage(err , '');
        const isPromoRefused = Boolean(query.body.promoCode) && /code/i.test(message);
        // a 409 is the same order still being placed (a double tap) , its message says so
        const isDuplicate = (err as ApiError).response?.status===409 && message!=='';
        toast.error(isPromoRefused || isDuplicate ? message : 'could not place the order , check your cart and try again');
        return rejectWithValue({message , isPromoRefused});
    }
})

export const cancelOrder = createAsyncThunk<void , ItemQuery , {rejectValue:string}>('order/cancelOrder' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await putOrderCancel(query.id , query.token);
        toast.success('order cancelled');
        dispatch(fetchOrders(query.token));
        // the cancelled order's pending points and the points it spent change , so they are loaded again
        dispatch(fetchPoints(query.token));
    }
    catch(err){
        toast.error('could not cancel , it may be shipped already');
        return rejectWithValue(errorMessage(err , 'could not cancel , it may be shipped already'));
    }
})

// the discount a code gives these items , checkout keeps it until the order is placed
// apply shows a refusal under the promo box , a check after a quantity change drops the code with a toast
export const checkPromo = createAsyncThunk<PromoCheck , PromoCheckQuery , {rejectValue:string}>('order/checkPromo' , async (query , {rejectWithValue})=>{
    try{
        const data = await postPromoCheck(query.body , query.token);
        return data.data;
    }
    catch(err){
        if(query.isRecheck){
            const message = errorMessage(err , 'the promo code no longer applies');
            toast(message);
            return rejectWithValue(message);
        }
        return rejectWithValue(errorMessage(err , 'could not check the promo code , try again'));
    }
})
