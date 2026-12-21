import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getCart , postCartItem , putCartItem , deleteCartItem} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Cart , CartQuantityQuery , ReorderQuery , ReorderResult} from '../../interfaces/types.ts'

export const fetchCart = createAsyncThunk<Cart[] , string , {rejectValue:string}>('cart/fetchCart' , async (token , {rejectWithValue})=>{
    try{
        const data = await getCart(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'your cart could not load'));
    }
})

// the cart is loaded again , so every add to cart button changes right away
export const addToCart = createAsyncThunk<void , CartQuantityQuery , {rejectValue:string}>('cart/addToCart' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await postCartItem({productId:query.productId , quantity:query.quantity} , query.token);
        toast.success('Added to cart');
        dispatch(fetchCart(query.token));
    }
    catch(err){
        toast.error('could not add , it may be out of stock');
        return rejectWithValue(errorMessage(err , 'could not add , it may be out of stock'));
    }
})

// one by one , the backend refuses an item that is out of stock or has too little left , so that item is skipped
// the same quantity as the old order or nothing , the cart is loaded again at the end
export const reorderItems = createAsyncThunk<ReorderResult , ReorderQuery , {rejectValue:string}>('cart/reorderItems' , async (query , {dispatch , rejectWithValue})=>{
    try{
        let added = 0;
        for(const item of query.items){
            try{
                await postCartItem({productId:item.product , quantity:item.quantity} , query.token);
                added++;
            }
            catch{
                // skipped , counted below
            }
        }
        const skipped = query.items.length - added;
        if(added===0){
            toast.error('nothing added , these items are out of stock or have too little left');
        }
        else if(skipped===0){
            toast.success(`${added} ${added===1 ? 'item' : 'items'} added to cart`);
        }
        else{
            toast(`${added} added , ${skipped} skipped because of stock`);
        }
        await dispatch(fetchCart(query.token));
        return {added , skipped};
    }
    catch(err){
        toast.error('could not reorder , try again');
        return rejectWithValue(errorMessage(err , 'could not reorder , try again'));
    }
})

// the last one removed drops the whole cart entry , the cart is loaded again before the row is free
export const changeCartQuantity = createAsyncThunk<void , CartQuantityQuery , {rejectValue:string}>('cart/changeCartQuantity' , async (query , {dispatch , rejectWithValue})=>{
    try{
        if(query.quantity < 1){
            await deleteCartItem(query.productId , query.token);
        }
        else{
            await putCartItem(query.productId , {quantity:query.quantity} , query.token);
        }
        await dispatch(fetchCart(query.token));
    }
    catch(err){
        toast.error('could not update the cart , try again');
        return rejectWithValue(errorMessage(err , 'could not update the cart , try again'));
    }
})

