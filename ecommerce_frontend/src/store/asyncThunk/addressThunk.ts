import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getAddresses , postAddress , putAddress , putDefaultAddress , deleteAddress} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {SavedAddress , AddressResponse , SaveAddressQuery , ItemQuery} from '../../interfaces/types.ts'

export const fetchAddresses = createAsyncThunk<SavedAddress[] , string , {rejectValue:string}>('address/fetchAddresses' , async (token , {rejectWithValue})=>{
    try{
        const data = await getAddresses(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'addresses could not load'));
    }
})

// every address route answers with the whole list , so the slice takes it from the answer
export const saveAddress = createAsyncThunk<AddressResponse , SaveAddressQuery , {rejectValue:string}>('address/saveAddress' , async (query , {rejectWithValue})=>{
    try{
        const data = query.id ? await putAddress(query.id , query.body , query.token) : await postAddress(query.body , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not save the address');
        toast.error(message);
        return rejectWithValue(message);
    }
})

export const makeDefaultAddress = createAsyncThunk<AddressResponse , ItemQuery , {rejectValue:string}>('address/makeDefaultAddress' , async (query , {rejectWithValue})=>{
    try{
        const data = await putDefaultAddress(query.id , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not change the default address');
        toast.error(message);
        return rejectWithValue(message);
    }
})

export const removeAddress = createAsyncThunk<AddressResponse , ItemQuery , {rejectValue:string}>('address/removeAddress' , async (query , {rejectWithValue})=>{
    try{
        const data = await deleteAddress(query.id , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not delete the address');
        toast.error(message);
        return rejectWithValue(message);
    }
})
