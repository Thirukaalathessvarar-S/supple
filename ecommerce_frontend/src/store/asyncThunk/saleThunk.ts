import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getSale , putSale , uploadImage} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Sale , SaveSaleQuery} from '../../interfaces/types.ts'

export const fetchSale = createAsyncThunk<Sale | null , void , {rejectValue:string}>('sale/fetchSale' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getSale();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'the sale section could not load'));
    }
})

// only newly picked files are uploaded , the others keep the saved url in the body
export const saveSale = createAsyncThunk<Sale | null , SaveSaleQuery , {rejectValue:string}>('sale/saveSale' , async (query , {rejectWithValue})=>{
    const body = {...query.body};
    try{
        if(query.files.leftImage){
            body.leftImage = await uploadImage(query.files.leftImage);
        }
        if(query.files.rightImage){
            body.rightImage = await uploadImage(query.files.rightImage);
        }
        if(query.files.bgImage){
            body.bgImage = await uploadImage(query.files.bgImage);
        }
        const data = await putSale(body , query.token);
        toast.success('sale section saved');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not save the sale section , try again');
        toast.error(message);
        return rejectWithValue(message);
    }
})
