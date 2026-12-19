import {createAsyncThunk} from '@reduxjs/toolkit'
import {getDeliveryEstimate} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {DeliveryEstimate} from '../../interfaces/types.ts'

// the box and the checkout show the answer or its error , so there is no toast
export const fetchDeliveryEstimate = createAsyncThunk<DeliveryEstimate , string , {rejectValue:string}>('deliveryEstimate/fetchDeliveryEstimate' , async (pincode , {rejectWithValue})=>{
    try{
        const data = await getDeliveryEstimate(pincode);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'delivery date could not load'));
    }
})
