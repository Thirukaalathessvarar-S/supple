import {createSlice} from '@reduxjs/toolkit'
import {fetchCart , addToCart , changeCartQuantity , reorderItems} from '../../asyncThunk/cartThunk.ts'
import type {CartState} from '../../../interfaces/types.ts'

const initialState: CartState = {
    items:[],
    loading:false,
    error:'',
    savingId:'',
    isReordering:false
}

const cartSlice = createSlice({
    name:'cart',
    initialState,
    reducers:{
        clearCart(){
            return initialState;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCart.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCart.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchCart.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(addToCart.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(addToCart.fulfilled , (state)=>{
                state.savingId = '';
            })
            .addCase(addToCart.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(reorderItems.pending , (state)=>{
                state.isReordering = true;
            })
            .addCase(reorderItems.fulfilled , (state)=>{
                state.isReordering = false;
            })
            .addCase(reorderItems.rejected , (state)=>{
                state.isReordering = false;
            })
            .addCase(changeCartQuantity.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(changeCartQuantity.fulfilled , (state)=>{
                state.savingId = '';
            })
            .addCase(changeCartQuantity.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export const {clearCart} = cartSlice.actions
export default cartSlice.reducer
