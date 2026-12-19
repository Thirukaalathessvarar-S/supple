import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getBanners , postBanner , putBanner , deleteBanner , uploadImage} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {bannerImageProps} from '../../constants/heroBanner.ts'
import type {Banner , SaveBannerQuery , ItemQuery} from '../../interfaces/types.ts'

export const fetchBanners = createAsyncThunk<Banner[] , void , {rejectValue:string}>('banner/fetchBanners' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getBanners();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'banners could not load'));
    }
})

// only newly picked files are uploaded , an edit without one keeps the url in the body
export const saveBanner = createAsyncThunk<void , SaveBannerQuery , {rejectValue:string}>('banner/saveBanner' , async (query , {dispatch , rejectWithValue})=>{
    const body = {...query.body};
    try{
        for(const prop of bannerImageProps){
            const file = query.files[prop.slot];
            if(file){
                body[prop.slot] = await uploadImage(file);
            }
        }
    }
    catch{
        toast.error('image upload failed , try again');
        return rejectWithValue('image upload failed , try again');
    }
    try{
        if(query.id){
            await putBanner(query.id , body , query.token);
        }
        else{
            await postBanner(body , query.token);
        }
        toast.success(query.id ? 'banner updated' : 'banner created');
        dispatch(fetchBanners());
    }
    catch{
        toast.error('could not save , check the details or your admin sign in may have expired');
        return rejectWithValue('could not save , check the details or your admin sign in may have expired');
    }
})

export const removeBanner = createAsyncThunk<void , ItemQuery , {rejectValue:string}>('banner/removeBanner' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await deleteBanner(query.id , query.token);
        toast.success('banner deleted');
        dispatch(fetchBanners());
    }
    catch(err){
        toast.error('could not delete , your admin sign in may have expired');
        return rejectWithValue(errorMessage(err , 'could not delete , your admin sign in may have expired'));
    }
})
