import {createSlice} from '@reduxjs/toolkit'
import {fetchStockAlerts , addStockAlert , removeStockAlert} from '../../asyncThunk/stockAlertThunk.ts'
import {addShopperNotification} from '../shopperNotification/shopperNotificationSlice.ts'
import type {StockAlertState} from '../../../interfaces/types.ts'

const initialState: StockAlertState = {
    productIds:[],
    savingId:'',
    error:''
}

const stockAlertSlice = createSlice({
    name:'stockAlert',
    initialState,
    reducers:{
        clearStockAlerts(){
            return initialState;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchStockAlerts.pending , (state)=>{
                state.error = '';
            })
            .addCase(fetchStockAlerts.fulfilled , (state , action)=>{
                state.productIds = action.payload;
            })
            .addCase(fetchStockAlerts.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'please try again';
            })
            .addCase(addStockAlert.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(addStockAlert.fulfilled , (state , action)=>{
                state.savingId = '';
                state.productIds = action.payload;
            })
            .addCase(addStockAlert.rejected , (state , action)=>{
                state.savingId = '';
                state.error = action.payload ?? 'please try again';
            })
            .addCase(removeStockAlert.pending , (state , action)=>{
                state.savingId = action.meta.arg.productId;
            })
            .addCase(removeStockAlert.fulfilled , (state , action)=>{
                state.savingId = '';
                state.productIds = action.payload;
            })
            .addCase(removeStockAlert.rejected , (state , action)=>{
                state.savingId = '';
                state.error = action.payload ?? 'please try again';
            })
            // the server removes a "notify me" when it sends the restock , so the bell turns off here too
            .addCase(addShopperNotification , (state , action)=>{
                const productId = action.payload.product?._id;
                if(action.payload.type!=='restock' || !productId){
                    return;
                }
                state.productIds = state.productIds.filter((id)=>id!==productId);
            })
    },
})

export const {clearStockAlerts} = stockAlertSlice.actions
export default stockAlertSlice.reducer
