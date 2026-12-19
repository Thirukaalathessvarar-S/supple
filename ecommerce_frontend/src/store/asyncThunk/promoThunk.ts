import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getPromos , postPromo , putPromo , deletePromo} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Promo , SavePromoQuery , PromoSaveError , ItemQuery} from '../../interfaces/types.ts'

export const fetchPromos = createAsyncThunk<Promo[] , string , {rejectValue:string}>('promo/fetchPromos' , async (token , {rejectWithValue})=>{
    try{
        const data = await getPromos(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'promo codes could not load'));
    }
})

// 409 means the code is taken , the form shows that one under the code box and any other refusal is a toast
export const savePromo = createAsyncThunk<void , SavePromoQuery , {rejectValue:PromoSaveError}>('promo/savePromo' , async (query , {dispatch , rejectWithValue})=>{
    try{
        if(query.id){
            await putPromo(query.id , query.body , query.token);
        }
        else{
            await postPromo(query.body , query.token);
        }
        toast.success(query.id ? 'promo code updated' : 'promo code created');
        dispatch(fetchPromos(query.token));
    }
    catch(err){
        const isTaken = (err as {response?:{status?:number}}).response?.status===409;
        const message = errorMessage(err , isTaken ? 'A promo code with this code already exists' : 'could not save the promo code');
        if(!isTaken){
            toast.error(message);
        }
        return rejectWithValue({message , isTaken});
    }
})

export const removePromo = createAsyncThunk<void , ItemQuery , {rejectValue:string}>('promo/removePromo' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await deletePromo(query.id , query.token);
        toast.success('promo code deleted');
        dispatch(fetchPromos(query.token));
    }
    catch(err){
        const message = errorMessage(err , 'could not delete the promo code');
        toast.error(message);
        return rejectWithValue(message);
    }
})
