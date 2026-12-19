import {createSlice} from '@reduxjs/toolkit'
import {fetchDeliveryEstimate} from '../../asyncThunk/deliveryEstimateThunk.ts'
import type {DeliveryEstimateState} from '../../../interfaces/types.ts'

const initialState: DeliveryEstimateState = {
    estimate:null,
    loading:false,
    error:''
}

const deliveryEstimateSlice = createSlice({
    name:'deliveryEstimate',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchDeliveryEstimate.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchDeliveryEstimate.fulfilled , (state , action)=>{
                state.loading = false;
                state.estimate = action.payload;
            })
            .addCase(fetchDeliveryEstimate.rejected , (state , action)=>{
                state.loading = false;
                state.estimate = null;
                state.error = action.payload ?? 'please try again';
            })
    },
})

export default deliveryEstimateSlice.reducer
