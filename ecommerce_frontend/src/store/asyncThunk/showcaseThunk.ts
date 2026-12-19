import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getShowcase , putShowcase , uploadImage} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {showcaseTiles} from '../../constants/showcaseTiles.ts'
import type {Showcase , SaveShowcaseQuery} from '../../interfaces/types.ts'

export const fetchShowcase = createAsyncThunk<Showcase | null , void , {rejectValue:string}>('showcase/fetchShowcase' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getShowcase();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'the showcase could not load'));
    }
})

// only newly picked files are uploaded , the others keep the saved url in the body
export const saveShowcase = createAsyncThunk<Showcase | null , SaveShowcaseQuery , {rejectValue:string}>('showcase/saveShowcase' , async (query , {rejectWithValue})=>{
    const body = {...query.body};
    try{
        for(const tile of showcaseTiles){
            const file = query.files[tile.image];
            if(file){
                body[tile.image] = await uploadImage(file);
            }
        }
        const data = await putShowcase(body , query.token);
        toast.success('showcase saved');
        return data.data;
    }
    catch(err){
        const message = errorMessage(err , 'could not save the showcase , try again');
        toast.error(message);
        return rejectWithValue(message);
    }
})
