import {createSlice} from '@reduxjs/toolkit'
import {fetchWishlist , addToWishlist , removeFromWishlist} from '../../asyncThunk/wishlistThunk.ts'
import {addShopperNotification} from '../shopperNotification/shopperNotificationSlice.ts'
import {applyProductChange} from '../../../utils/productChange.ts'
import type {WishlistState} from '../../../interfaces/types.ts'

// loading starts true , the header fetches the list as soon as a user is signed in
const initialState: WishlistState = {
    items:[],
    loading:true,
    savingId:''
}

const wishlistSlice = createSlice({
    name:'wishlist',
    initialState,
    reducers:{
        clearWishlist(){
            return initialState;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchWishlist.pending , (state)=>{
                state.loading = true;
            })
            .addCase(fetchWishlist.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchWishlist.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
            })
            .addCase(addToWishlist.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(addToWishlist.fulfilled , (state , action)=>{
                state.items = action.payload.data;
                state.savingId = '';
            })
            .addCase(addToWishlist.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(removeFromWishlist.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(removeFromWishlist.fulfilled , (state , action)=>{
                state.items = action.payload.data;
                state.savingId = '';
            })
            .addCase(removeFromWishlist.rejected , (state)=>{
                state.savingId = '';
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

export const {clearWishlist} = wishlistSlice.actions
export default wishlistSlice.reducer
