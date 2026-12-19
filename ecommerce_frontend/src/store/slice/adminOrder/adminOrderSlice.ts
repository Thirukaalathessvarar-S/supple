import {createSlice} from '@reduxjs/toolkit'
import {fetchAdminOrders , setOrderStatus} from '../../asyncThunk/adminOrderThunk.ts'
import type {AdminOrderState} from '../../../interfaces/types.ts'

const initialState: AdminOrderState = {
    items:[],
    loading:true,
    error:'',
    savingId:''
}

const adminOrderSlice = createSlice({
    name:'adminOrder',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAdminOrders.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminOrders.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchAdminOrders.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(setOrderStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(setOrderStatus.fulfilled , (state , action)=>{
                state.savingId = '';
                const order = state.items.find((item)=>item._id===action.meta.arg.id);
                if(order){
                    order.status = action.meta.arg.status;
                }
            })
            .addCase(setOrderStatus.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export default adminOrderSlice.reducer
