import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCustomers} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Customer} from '../../interfaces/types.ts'

export const fetchCustomers = createAsyncThunk<Customer[] , string , {rejectValue:string}>('customer/fetchCustomers' , async (token , {rejectWithValue})=>{
    try{
        const data = await getCustomers(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'customers could not load'));
    }
})
