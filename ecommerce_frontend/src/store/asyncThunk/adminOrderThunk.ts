import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getAllOrders , putOrderStatus} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {AdminOrder , OrderStatusQuery} from '../../interfaces/types.ts'

export const fetchAdminOrders = createAsyncThunk<AdminOrder[] , string , {rejectValue:string}>('adminOrder/fetchAdminOrders' , async (token , {rejectWithValue})=>{
    try{
        const data = await getAllOrders(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'orders could not load'));
    }
})

// a cancel is a status change too , only its toasts differ
export const setOrderStatus = createAsyncThunk<void , OrderStatusQuery , {rejectValue:string}>('adminOrder/setOrderStatus' , async (query , {dispatch , rejectWithValue})=>{
    const isCancel = query.status==='cancelled';
    try{
        await putOrderStatus(query.id , {status:query.status , cancelReason:query.cancelReason , courier:query.courier , trackingNumber:query.trackingNumber} , query.token);
        toast.success(isCancel ? 'order cancelled' : 'status updated');
        dispatch(fetchAdminOrders(query.token));
    }
    catch(err){
        const message = isCancel ? 'could not cancel the order , try again' : 'could not update the status , try again';
        toast.error(message);
        return rejectWithValue(errorMessage(err , message));
    }
})
