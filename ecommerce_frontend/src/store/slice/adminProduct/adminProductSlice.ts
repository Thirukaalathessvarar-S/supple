import {createSlice} from '@reduxjs/toolkit'
import {fetchAdminProducts} from '../../asyncThunk/adminProductThunk.ts'
import type {AdminProductState} from '../../../interfaces/types.ts'

const initialState: AdminProductState = {
    items:[],
    loading:true,
    error:''
}

const adminProductSlice = createSlice({
    name:'adminProduct',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAdminProducts.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminProducts.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchAdminProducts.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
    },
})

export default adminProductSlice.reducer
