import {createSlice} from '@reduxjs/toolkit'
import {fetchProductDetails , fetchBoughtTogether , fetchRelatedFor} from '../../asyncThunk/productThunk.ts'
import {addShopperNotification} from '../shopperNotification/shopperNotificationSlice.ts'
import {applyProductChange} from '../../../utils/productChange.ts'
import type {ProductDetailState} from '../../../interfaces/types.ts'

// the product page , the image page , buy now and the admin edit form all read one product from here
const initialState: ProductDetailState = {
    item:null,
    loading:false,
    error:'',
    latestRequestId:'',
    boughtTogether:[],
    relatedFor:[]
}

const productDetailSlice = createSlice({
    name:'productDetail',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchProductDetails.pending , (state , action)=>{
                // the newest request wins , an older product's answer is dropped below
                state.latestRequestId = action.meta.requestId;
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchProductDetails.fulfilled , (state , action)=>{
                if(action.meta.requestId!==state.latestRequestId){
                    return;
                }
                state.loading = false;
                state.item = action.payload;
            })
            .addCase(fetchProductDetails.rejected , (state , action)=>{
                if(action.meta.requestId!==state.latestRequestId){
                    return;
                }
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchBoughtTogether.pending , (state)=>{
                state.boughtTogether = [];
            })
            .addCase(fetchBoughtTogether.fulfilled , (state , action)=>{
                state.boughtTogether = action.payload;
            })
            .addCase(fetchBoughtTogether.rejected , (state)=>{
                state.boughtTogether = [];
            })
            .addCase(fetchRelatedFor.fulfilled , (state , action)=>{
                state.relatedFor = action.payload;
            })
            .addCase(fetchRelatedFor.rejected , (state)=>{
                state.relatedFor = [];
            })
            // a restock or price drop arrived live , the loaded copy follows it
            .addCase(addShopperNotification , (state , action)=>{
                const change = action.payload.product;
                if(!change){
                    return;
                }
                applyProductChange(state.item , change);
                state.boughtTogether.forEach((product)=>applyProductChange(product , change));
                state.relatedFor.forEach((product)=>applyProductChange(product , change));
            })
    },
})

export default productDetailSlice.reducer
