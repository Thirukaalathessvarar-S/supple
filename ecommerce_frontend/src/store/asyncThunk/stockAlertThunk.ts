import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getStockAlerts , postStockAlert , deleteStockAlert} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {StockAlertQuery} from '../../interfaces/types.ts'

export const fetchStockAlerts = createAsyncThunk<string[] , string , {rejectValue:string}>('stockAlert/fetchStockAlerts' , async (token , {rejectWithValue})=>{
    try{
        const data = await getStockAlerts(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'your alerts could not load'));
    }
})

// add and remove answer with the whole list , the toast shows the backend's message
export const addStockAlert = createAsyncThunk<string[] , StockAlertQuery , {rejectValue:string}>('stockAlert/addStockAlert' , async (query , {rejectWithValue})=>{
    try{
        const data = await postStockAlert(query.productId , query.token);
        toast.success(data.message ?? 'we will notify you');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not save the alert');
        toast.error(message);
        return rejectWithValue(message);
    }
})

export const removeStockAlert = createAsyncThunk<string[] , StockAlertQuery , {rejectValue:string}>('stockAlert/removeStockAlert' , async (query , {rejectWithValue})=>{
    try{
        const data = await deleteStockAlert(query.productId , query.token);
        toast.success(data.message ?? 'alert removed');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not remove the alert');
        toast.error(message);
        return rejectWithValue(message);
    }
})
