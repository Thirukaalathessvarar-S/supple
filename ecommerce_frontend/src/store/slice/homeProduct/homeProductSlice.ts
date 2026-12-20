import {createSlice} from '@reduxjs/toolkit'
import {fetchHomeProducts} from '../../asyncThunk/homeProductThunk.ts'
import {addShopperNotification} from '../shopperNotification/shopperNotificationSlice.ts'
import {applyProductChange} from '../../../utils/productChange.ts'
import type {HomeProductState} from '../../../interfaces/types.ts'

// loading starts true , home fetches on mount
const initialState: HomeProductState = {
    items:[],
    total:0,
    hasMore:false,
    loading:true,
    loadingMore:false,
    error:'',
    latestRequestId:'',
    suggestion:''
}

const homeProductSlice = createSlice({
    name:'homeProduct',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchHomeProducts.pending , (state , action)=>{
                // the newest request wins , an older one's answer is dropped below
                state.latestRequestId = action.meta.requestId;
                state.error = '';
                if(action.meta.arg.skip===0){
                    state.loading = true;
                    state.loadingMore = false;
                }
                else{
                    state.loadingMore = true;
                }
            })
            .addCase(fetchHomeProducts.fulfilled , (state , action)=>{
                if(action.meta.requestId!==state.latestRequestId){
                    return;      // an older category or search
                }
                if(action.meta.arg.skip===0){
                    state.items = action.payload.data;
                    state.suggestion = action.payload.suggestion ?? '';
                }
                else{
                    state.items = [...state.items , ...action.payload.data];
                }
                state.total = action.payload.total;
                state.hasMore = action.payload.hasMore;
                state.loading = false;
                state.loadingMore = false;
            })
            .addCase(fetchHomeProducts.rejected , (state , action)=>{
                if(action.meta.aborted || action.meta.requestId!==state.latestRequestId){
                    return;      // a newer request is already loading
                }
                state.error = action.payload ?? 'please try again';
                if(action.meta.arg.skip===0){
                    state.loading = false;
                    state.items = [];      // a 400 shows no products
                    state.hasMore = false;
                }
                else{
                    state.loadingMore = false;      // the cards stay , a try again button shows
                }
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

export default homeProductSlice.reducer
