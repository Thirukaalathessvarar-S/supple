import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getShippingExperiences , postShippingExperience} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ShippingExperience , ShippingExperienceQuery} from '../../interfaces/types.ts'

// the orders this shopper already rated , a failed load only shows the stars empty , no toast
export const fetchShippingExperiences = createAsyncThunk<ShippingExperience[] , string , {rejectValue:string}>('shippingExperience/fetchShippingExperiences' , async (token , {rejectWithValue})=>{
    try{
        const data = await getShippingExperiences(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'ratings could not load'));
    }
})

// one rating for each order , the server refuses a second one
export const sendShippingExperience = createAsyncThunk<ShippingExperience , ShippingExperienceQuery , {rejectValue:string}>('shippingExperience/sendShippingExperience' , async (query , {rejectWithValue})=>{
    try{
        await postShippingExperience(query.body , query.token);
        toast.success('thank you for your feedback');
        return {order:query.body.orderId , rating:query.body.rating};
    }
    catch(err){
        const message = errorMessage(err , 'could not send your rating');
        toast.error(message);
        return rejectWithValue(message);
    }
})
