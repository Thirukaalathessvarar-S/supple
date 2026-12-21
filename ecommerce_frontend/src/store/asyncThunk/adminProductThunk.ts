import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getAdminProducts , getAdminProductPage , postProduct , updateProduct , deleteProduct , uploadImage , importProducts} from '../../helpers/backend_helper.ts'
import {ADMIN_PRODUCT_PAGE_SIZE} from '../../constants/adminProducts.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {AdminProduct , AdminProductQuery , AdminProductPage , SaveProductQuery , ItemQuery , ImportProductsQuery , ImportProductsResult} from '../../interfaces/types.ts'

export const fetchAdminProducts = createAsyncThunk<AdminProduct[] , void , {rejectValue:string}>('adminProduct/fetchAdminProducts' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getAdminProducts();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'products could not load'));
    }
})

// the products page only loads the page it shows
export const fetchAdminProductPage = createAsyncThunk<AdminProductPage , AdminProductQuery , {rejectValue:string}>('adminProductPage/fetchAdminProductPage' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAdminProductPage(query.page , ADMIN_PRODUCT_PAGE_SIZE , query.search , query.category , query.stock , query.token);
        return {data:data.data , total:data.total , page:data.page , totalPages:data.totalPages};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'products could not load'));
    }
})

// the new images are uploaded first , a failed upload stops the save
export const saveProduct = createAsyncThunk<void , SaveProductQuery , {rejectValue:string}>('adminProductPage/saveProduct' , async (query , {rejectWithValue})=>{
    let uploaded: string[] = [];
    try{
        uploaded = await Promise.all(query.files.map((file)=>uploadImage(file)));
    }
    catch{
        toast.error('image upload failed , try again');
        return rejectWithValue('image upload failed , try again');
    }
    try{
        const body = {...query.body , images:[...query.body.images , ...uploaded]};
        if(query.id){
            await updateProduct(query.id , body , query.token);
        }
        else{
            await postProduct(body , query.token);
        }
        toast.success(query.id ? 'product updated' : 'product added');
    }
    catch{
        toast.error('could not save , your admin sign in may have expired');
        return rejectWithValue('could not save , your admin sign in may have expired');
    }
})

export const removeProduct = createAsyncThunk<void , ItemQuery , {rejectValue:string}>('adminProductPage/removeProduct' , async (query , {rejectWithValue})=>{
    try{
        await deleteProduct(query.id , query.token);
        toast.success('product deleted');
    }
    catch{
        toast.error('could not delete , your admin sign in may have expired');
        return rejectWithValue('could not delete , your admin sign in may have expired');
    }
})

// a csv of new products , dryRun only checks the rows so the admin sees them before anything is added
export const runProductImport = createAsyncThunk<ImportProductsResult , ImportProductsQuery , {rejectValue:string}>('adminProductPage/runProductImport' , async (query , {rejectWithValue})=>{
    try{
        const data = await importProducts(query.body , query.token);
        if(!query.body.dryRun){
            toast.success(data.message ?? 'products added');
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not read the file , your admin sign in may have expired'));
    }
})
