import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getWishlist , postWishlistItem , deleteWishlistItem} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Product , WishlistQuery , WishlistResponse} from '../../interfaces/types.ts'

export const fetchWishlist = createAsyncThunk<Product[] , string , {rejectValue:string}>('wishlist/fetchWishlist' , async (token , {rejectWithValue})=>{
    try{
        const data = await getWishlist(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'your wishlist could not load'));
    }
})

// add and remove answer with the whole list , the toast shows the backend's message
export const addToWishlist = createAsyncThunk<WishlistResponse , WishlistQuery , {rejectValue:string}>('wishlist/addToWishlist' , async (query , {rejectWithValue})=>{
    try{
        const data = await postWishlistItem(query.productId , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not add to wishlist');
        toast.error(message);
        return rejectWithValue(message);
    }
})

export const removeFromWishlist = createAsyncThunk<WishlistResponse , WishlistQuery , {rejectValue:string}>('wishlist/removeFromWishlist' , async (query , {rejectWithValue})=>{
    try{
        const data = await deleteWishlistItem(query.productId , query.token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not remove from wishlist');
        toast.error(message);
        return rejectWithValue(message);
    }
})
