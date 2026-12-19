import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getSetting , putSetting} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ShopSetting , SaveSettingQuery} from '../../interfaces/types.ts'

export const fetchSetting = createAsyncThunk<ShopSetting , void , {rejectValue:string}>('setting/fetchSetting' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getSetting();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'the shop settings could not load'));
    }
})

export const saveSetting = createAsyncThunk<ShopSetting , SaveSettingQuery , {rejectValue:string}>('setting/saveSetting' , async (query , {rejectWithValue})=>{
    try{
        const data = await putSetting(query.body , query.token);
        toast.success('settings saved');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not save the settings , try again');
        toast.error(message);
        return rejectWithValue(message);
    }
})
