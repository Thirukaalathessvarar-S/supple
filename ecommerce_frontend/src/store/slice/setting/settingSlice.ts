import {createSlice} from '@reduxjs/toolkit'
import {fetchSetting , saveSetting} from '../../asyncThunk/settingThunk.ts'
import type {SettingState} from '../../../interfaces/types.ts'

const initialState: SettingState = {
    freeDeliveryFrom:null,
    codLimit:0,
    loading:false,
    error:'',
    saving:false
}

const settingSlice = createSlice({
    name:'setting',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchSetting.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchSetting.fulfilled , (state , action)=>{
                state.loading = false;
                state.freeDeliveryFrom = action.payload.freeDeliveryFrom;
                state.codLimit = action.payload.codLimit ?? 0;
            })
            .addCase(fetchSetting.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(saveSetting.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveSetting.fulfilled , (state , action)=>{
                state.saving = false;
                state.freeDeliveryFrom = action.payload.freeDeliveryFrom;
                state.codLimit = action.payload.codLimit ?? 0;
            })
            .addCase(saveSetting.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export default settingSlice.reducer
