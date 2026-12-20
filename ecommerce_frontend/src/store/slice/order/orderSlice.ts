import {createSlice} from '@reduxjs/toolkit'
import {fetchOrders , fetchPoints , placeOrder , cancelOrder , checkPromo} from '../../asyncThunk/orderThunk.ts'
import {clearUser} from '../auth/authSlice.ts'
import type {OrderState , PromoCheck} from '../../../interfaces/types.ts'

// the applied code is kept by store.ts , so a refresh does not lose it ; the promo box checks it again
function loadPromo(): PromoCheck | null {
    try{
        return JSON.parse(localStorage.getItem('promo') ?? 'null');
    }
    catch{
        return null;
    }
}

const initialState: OrderState = {
    items:[],
    points:{credited:0 , pending:0 , nextExpiry:null , expiries:[]},
    loading:false,
    error:'',
    saving:false,
    savingId:'',
    placeStatus:'idle',
    promo:loadPromo(),
    promoStatus:'idle',
    promoError:''
}

const orderSlice = createSlice({
    name:'order',
    initialState,
    reducers:{
        // sign out , the next shopper does not get this code
        clearOrders(){
            return {...initialState , promo:null};
        },
        // the payment step resets it when it opens and when it closes
        resetPlaceStatus(state){
            state.placeStatus = 'idle';
        },
        // a new payment step starts without a code
        clearPromo(state){
            state.promo = null;
            state.promoStatus = 'idle';
            state.promoError = '';
        },
        // typing in the promo box clears the old message
        clearPromoError(state){
            state.promoError = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchOrders.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchOrders.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchOrders.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchPoints.fulfilled , (state , action)=>{
                state.points = action.payload;
            })
            .addCase(placeOrder.pending , (state)=>{
                state.saving = true;
                state.placeStatus = 'saving';
            })
            .addCase(placeOrder.fulfilled , (state)=>{
                state.saving = false;
                state.promo = null;      // the code is used , the next order starts without it
                if(state.placeStatus==='saving'){
                    state.placeStatus = 'saved';
                }
            })
            .addCase(placeOrder.rejected , (state , action)=>{
                state.saving = false;
                if(state.placeStatus==='saving'){
                    state.placeStatus = 'failed';
                }
                if(action.payload?.isPromoRefused){
                    state.promo = null;      // the shopper can pay without it or try another
                }
            })
            // apply shows a refusal under the box , a check after a quantity change drops the code
            .addCase(checkPromo.pending , (state , action)=>{
                if(!action.meta.arg.isRecheck){
                    state.promoStatus = 'saving';
                }
            })
            .addCase(checkPromo.fulfilled , (state , action)=>{
                state.promo = action.payload;
                if(!action.meta.arg.isRecheck){
                    state.promoStatus = 'saved';
                    state.promoError = '';
                }
            })
            .addCase(checkPromo.rejected , (state , action)=>{
                if(action.meta.arg.isRecheck){
                    state.promo = null;
                    return;
                }
                state.promoStatus = 'failed';
                state.promoError = action.payload ?? 'could not check the promo code , try again';
            })
            .addCase(clearUser , (state)=>{
                state.promo = null;
            })
            .addCase(cancelOrder.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(cancelOrder.fulfilled , (state , action)=>{
                state.savingId = '';
                const order = state.items.find((item)=>item._id===action.meta.arg.id);
                if(order){
                    order.status = 'cancelled';
                }
            })
            .addCase(cancelOrder.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export const {clearOrders , resetPlaceStatus , clearPromo , clearPromoError} = orderSlice.actions
export default orderSlice.reducer
