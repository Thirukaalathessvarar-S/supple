import {createAsyncThunk} from '@reduxjs/toolkit'
import {getProductsByCategory , searchProducts , getProductDetails , getProductBySlug , getBoughtTogether , getRelatedFor} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Product , ProductListResult , ProductWithDetails} from '../../interfaces/types.ts'

// an empty or unknown category falls back to a search for its name
export const fetchProducts = createAsyncThunk<ProductListResult , string , {rejectValue:string}>('product/fetchProducts' , async (category , {rejectWithValue})=>{
    try{
        const data = await getProductsByCategory(category);
        if(data.data.length > 0){
            return {items:data.data , isSearch:false};
        }
    }
    catch{
        // the search below runs instead
    }
    try{
        const data = await searchProducts(category);
        return {items:data.data , isSearch:true};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'products could not load'));
    }
})

// one request fills the product page , reviews and tags included
export const fetchProductDetails = createAsyncThunk<ProductWithDetails , string , {rejectValue:string}>('productDetail/fetchProductDetails' , async (id , {rejectWithValue})=>{
    try{
        // an old link carries the id , a new one the readable slug
        const data = /^[0-9a-fA-F]{24}$/.test(id) ? await getProductDetails(id) : await getProductBySlug(id);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'product not found'));
    }
})

// only real orders count , so most products have none
export const fetchBoughtTogether = createAsyncThunk<Product[] , string , {rejectValue:string}>('productDetail/fetchBoughtTogether' , async (id , {rejectWithValue})=>{
    try{
        const data = await getBoughtTogether(id);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'bought together could not load'));
    }
})

// four products like a group of products , the cart or the order at checkout
export const fetchRelatedFor = createAsyncThunk<Product[] , string[] , {rejectValue:string}>('productDetail/fetchRelatedFor' , async (ids , {rejectWithValue})=>{
    try{
        const data = await getRelatedFor(ids);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'suggestions could not load'));
    }
})
