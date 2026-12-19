import {createSlice} from '@reduxjs/toolkit'
import {fetchShippingExperiences , sendShippingExperience} from '../../asyncThunk/shippingExperienceThunk.ts'
import type {ShippingExperienceState} from '../../../interfaces/types.ts'

const initialState: ShippingExperienceState = {
    items:[],
    savingId:'',
}

const shippingExperienceSlice = createSlice({
    name:'shippingExperience',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchShippingExperiences.fulfilled , (state , action)=>{
                state.items = action.payload;
            })
            .addCase(sendShippingExperience.pending , (state , action)=>{
                state.savingId = action.meta.arg.body.orderId;
            })
            .addCase(sendShippingExperience.fulfilled , (state , action)=>{
                state.savingId = '';
                if(!state.items.some((item)=>item.order===action.payload.order)){
                    state.items.push(action.payload);
                }
            })
            .addCase(sendShippingExperience.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export default shippingExperienceSlice.reducer
