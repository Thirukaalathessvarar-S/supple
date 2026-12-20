import {createSlice} from '@reduxjs/toolkit'
import {fetchCustomers} from '../../asyncThunk/customerThunk.ts'
import type {CustomerState} from '../../../interfaces/types.ts'

const initialState: CustomerState = {
    items:[],
    loading:true,
    error:''
}

const customerSlice = createSlice({
    name:'customer',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCustomers.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCustomers.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchCustomers.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
    },
})

export default customerSlice.reducer
