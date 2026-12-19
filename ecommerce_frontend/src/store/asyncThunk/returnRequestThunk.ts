import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getAdminReturns , getMyReturns , getReturnEligibility , postReturnRequest , putReturnCancel , putReturnStatus} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {AdminReturnRequest , ReturnCancelQuery , ReturnEligibility , ReturnEligibilityQuery , ReturnRequest , ReturnRequestQuery , ReturnStatusQuery} from '../../interfaces/types.ts'

// this shopper's requests , a failed load only shows no return cards , no toast
export const fetchMyReturns = createAsyncThunk<ReturnRequest[] , string , {rejectValue:string}>('returnRequest/fetchMyReturns' , async (token , {rejectWithValue})=>{
    try{
        const data = await getMyReturns(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'returns could not load'));
    }
})

// the order page asks first , the items that can still go back and the last day
export const fetchReturnEligibility = createAsyncThunk<ReturnEligibility , ReturnEligibilityQuery , {rejectValue:string}>('returnRequest/fetchReturnEligibility' , async (query , {rejectWithValue})=>{
    try{
        const data = await getReturnEligibility(query.orderId , query.token);
        return {...data.data , order:query.orderId};
    }
    catch(err){
        const message = errorMessage(err , 'could not check this order for a return');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// the server works out the refund , the body only says what and why
export const sendReturnRequest = createAsyncThunk<ReturnRequest , ReturnRequestQuery , {rejectValue:string}>('returnRequest/sendReturnRequest' , async (query , {rejectWithValue})=>{
    try{
        const data = await postReturnRequest(query.body , query.token);
        toast.success('return requested');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not send your return request');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// only a request that is still waiting can be cancelled
export const cancelReturnRequest = createAsyncThunk<ReturnRequest , ReturnCancelQuery , {rejectValue:string}>('returnRequest/cancelReturnRequest' , async (query , {rejectWithValue})=>{
    try{
        const data = await putReturnCancel(query.id , query.token);
        toast.success('return request cancelled');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not cancel your return request');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// the admin page reads every request , whatever its status
export const fetchAdminReturns = createAsyncThunk<AdminReturnRequest[] , string , {rejectValue:string}>('returnRequest/fetchAdminReturns' , async (token , {rejectWithValue})=>{
    try{
        const data = await getAdminReturns(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'returns could not load'));
    }
})

// approve , reject , received or refunded , the server only allows the next step
export const setReturnStatus = createAsyncThunk<AdminReturnRequest , ReturnStatusQuery , {rejectValue:string}>('returnRequest/setReturnStatus' , async (query , {rejectWithValue})=>{
    try{
        const data = await putReturnStatus(query.id , query.body , query.token);
        toast.success('status updated');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not update , your admin sign in may have expired');
        toast.error(message);
        return rejectWithValue(message);
    }
})
