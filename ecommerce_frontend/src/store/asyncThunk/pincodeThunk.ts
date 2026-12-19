import {createAsyncThunk} from '@reduxjs/toolkit'
import {getPincode} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {PincodeInfo} from '../../interfaces/types.ts'

// the form shows the answer or the error under the pin code , so there is no toast
// the thunk's signal goes to the request , so aborting the dispatch cancels it
export const fetchPincode = createAsyncThunk<PincodeInfo , string , {rejectValue:string}>('pincode/fetchPincode' , async (pincode , {signal , rejectWithValue})=>{
    try{
        const data = await getPincode(pincode , signal);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'pin code could not be checked'));
    }
})
