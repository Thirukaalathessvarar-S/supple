import {createSlice} from '@reduxjs/toolkit'
import {fetchSale , saveSale} from '../../asyncThunk/saleThunk.ts'
import type {SaleState} from '../../../interfaces/types.ts'

const initialState: SaleState = {
    sale:null,
    loading:false,
    error:'',
    saving:false
}

const saleSlice = createSlice({
    name:'sale',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchSale.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchSale.fulfilled , (state , action)=>{
                state.loading = false;
                state.sale = action.payload;
            })
            .addCase(fetchSale.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(saveSale.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveSale.fulfilled , (state , action)=>{
                state.saving = false;
                state.sale = action.payload;
            })
            .addCase(saveSale.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export default saleSlice.reducer
