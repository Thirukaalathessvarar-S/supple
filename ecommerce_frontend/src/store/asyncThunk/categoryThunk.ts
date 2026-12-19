import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getCategories , getTrendingCategories , postCategory , putCategory , deleteCategory , uploadImage} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Category , TrendingCategory , SaveCategoryQuery , ItemQuery} from '../../interfaces/types.ts'

export const fetchCategories = createAsyncThunk<Category[] , void , {rejectValue:string}>('category/fetchCategories' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getCategories();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'categories could not load'));
    }
})

export const fetchTrendingCategories = createAsyncThunk<TrendingCategory[] , void , {rejectValue:string}>('category/fetchTrendingCategories' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getTrendingCategories();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'trending categories could not load'));
    }
})

// only newly picked files are uploaded , an edit without one keeps the url in the body
export const saveCategory = createAsyncThunk<void , SaveCategoryQuery , {rejectValue:string}>('category/saveCategory' , async (query , {dispatch , rejectWithValue})=>{
    const body = {...query.body};
    try{
        if(query.imageFile){
            body.image = await uploadImage(query.imageFile);
        }
        if(query.coverFile){
            body.coverImage = await uploadImage(query.coverFile);
        }
    }
    catch{
        toast.error('image upload failed , try again');
        return rejectWithValue('image upload failed , try again');
    }
    try{
        if(query.id){
            await putCategory(query.id , body , query.token);
        }
        else{
            await postCategory(body , query.token);
        }
        toast.success(query.id ? 'category updated' : 'category created');
        dispatch(fetchCategories());
    }
    catch{
        toast.error('could not save , the name may be used already or your admin sign in expired');
        return rejectWithValue('could not save , the name may be used already or your admin sign in expired');
    }
})

export const removeCategory = createAsyncThunk<void , ItemQuery , {rejectValue:string}>('category/removeCategory' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await deleteCategory(query.id , query.token);
        toast.success('category deleted');
        dispatch(fetchCategories());
    }
    catch{
        toast.error('could not delete , it may still have products or your admin sign in expired');
        return rejectWithValue('could not delete , it may still have products or your admin sign in expired');
    }
})
