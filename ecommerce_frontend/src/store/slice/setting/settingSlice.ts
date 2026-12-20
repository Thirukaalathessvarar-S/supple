import {createSlice} from '@reduxjs/toolkit'
import {fetchSetting , saveSetting} from '../../asyncThunk/settingThunk.ts'
import type {SettingState , ShopSetting} from '../../../interfaces/types.ts'

// a field missing on an older record keeps its default
function applySetting(state:SettingState , setting:ShopSetting){
    state.freeDeliveryFrom = setting.freeDeliveryFrom;
    state.codLimit = setting.codLimit ?? 0;
    state.deliveryFee = setting.deliveryFee ?? 40;
    state.contactPhone = setting.contactPhone ?? '';
    state.contactEmail = setting.contactEmail ?? '';
    state.contactAddress = setting.contactAddress ?? '';
}

const initialState: SettingState = {
    freeDeliveryFrom:null,
    codLimit:0,
    deliveryFee:40,
    contactPhone:'',
    contactEmail:'',
    contactAddress:'',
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
                applySetting(state , action.payload);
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
                applySetting(state , action.payload);
            })
            .addCase(saveSetting.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export default settingSlice.reducer
