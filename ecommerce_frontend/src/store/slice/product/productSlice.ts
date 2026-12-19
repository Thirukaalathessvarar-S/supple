import {createSlice} from '@reduxjs/toolkit'
import {fetchProducts} from '../../asyncThunk/productThunk.ts'
import {addShopperNotification} from '../shopperNotification/shopperNotificationSlice.ts'
import {applyProductChange} from '../../../utils/productChange.ts'
import type {ProductState} from '../../../interfaces/types.ts'

// loading starts true , every page fetches on mount
const initialState: ProductState = {
    items:[],
    loading:true,
    error:'',
    isSearch:false
}

const productSlice = createSlice({
    name:'product',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchProducts.pending , (state)=>{
                state.loading = true;
                state.error = '';
                state.isSearch = false;
            })
            .addCase(fetchProducts.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.isSearch = action.payload.isSearch;
            })
            .addCase(fetchProducts.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.items = [];      // a 400 shows no products
                state.error = action.payload ?? 'please try again';
            })
            // a restock or price drop arrived live , the loaded copy follows it
            .addCase(addShopperNotification , (state , action)=>{
                const change = action.payload.product;
                if(!change){
                    return;
                }
                state.items.forEach((product)=>applyProductChange(product , change));
            })
    },
})

export default productSlice.reducer
