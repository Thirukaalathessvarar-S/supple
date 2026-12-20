import {createSlice , type PayloadAction} from '@reduxjs/toolkit'
import {fetchShopperNotifications , fetchShopperUnreadCount , readShopperNotifications , clearAllShopperNotifications} from '../../asyncThunk/shopperNotificationThunk.ts'
import type {ShopperNotification , ShopperNotificationState} from '../../../interfaces/types.ts'

const initialState: ShopperNotificationState = {
    items:[],
    unread:0,
    total:0,
    hasMore:false,
    loading:true,
    error:'',
    reconnects:0
}

const shopperNotificationSlice = createSlice({
    name:'shopperNotification',
    initialState,
    reducers:{
        clearShopperNotifications(){
            return initialState;
        },
        // one pushed by the stream , the bell and the tab update without a reload
        addShopperNotification(state , action : PayloadAction<ShopperNotification>){
            if(state.items.some((note)=>note._id===action.payload._id)){
                return;
            }
            // the server replaced the older alert of the same kind for this product , so the list drops it too
            const product = action.payload.product;
            if(product){
                const older = state.items.filter((note)=>note.type===action.payload.type && note.product?._id===product._id).length;
                state.items = state.items.filter((note)=>!(note.type===action.payload.type && note.product?._id===product._id));
                state.total = state.total - older;
            }
            state.items.unshift(action.payload);
            state.total = state.total + 1;
            state.unread = state.unread + 1;
        },
        // the stream is back after a drop , what was sent meanwhile never arrives , so the pages load again
        streamReconnected(state){
            state.reconnects = state.reconnects + 1;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchShopperNotifications.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchShopperNotifications.fulfilled , (state , action)=>{
                state.loading = false;
                // a new notification shifts the pages , so one already shown can come back
                const fresh = action.payload.data.filter((note)=>!state.items.some((item)=>item._id===note._id));
                state.items = action.meta.arg.skip===0 ? action.payload.data : [...state.items , ...fresh];
                state.total = action.payload.total;
                state.unread = 0;      // the thunk read them all
                state.hasMore = action.payload.hasMore;
            })
            .addCase(fetchShopperNotifications.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchShopperUnreadCount.fulfilled , (state , action)=>{
                state.unread = action.payload;
            })
            // the row keeps its highlight , only the bell goes back to 0
            .addCase(readShopperNotifications.fulfilled , (state)=>{
                state.unread = 0;
            })
            .addCase(clearAllShopperNotifications.fulfilled , (state)=>{
                state.items = [];
                state.total = 0;
                state.unread = 0;
                state.hasMore = false;
            })
    },
})

export const {clearShopperNotifications , addShopperNotification , streamReconnected} = shopperNotificationSlice.actions
export default shopperNotificationSlice.reducer
