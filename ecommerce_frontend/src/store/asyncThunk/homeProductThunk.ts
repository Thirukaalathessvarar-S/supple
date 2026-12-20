import {createAsyncThunk} from '@reduxjs/toolkit'
import {getProductsByCategoryPage , searchProductsPage} from '../../helpers/backend_helper.ts'
import {PAGE_SIZE} from '../../constants/homeProducts.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {HomeProductQuery , PagedProducts} from '../../interfaces/types.ts'
import type {RootState} from '../store.ts'

// a search wins over the category , skip 0 starts the list again
export const fetchHomeProducts = createAsyncThunk<PagedProducts , HomeProductQuery , {rejectValue:string}>('homeProduct/fetchHomeProducts' , async (query , {rejectWithValue})=>{
    try{
        const data = query.search !== ''
            ? await searchProductsPage(query.search , query.skip , PAGE_SIZE)
            : await getProductsByCategoryPage(query.category , query.skip , PAGE_SIZE);
        return {data:data.data , total:data.total , hasMore:data.hasMore , suggestion:data.suggestion ?? ''};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'products could not load'));
    }
} , {
    // a next chunk waits for the one loading , and stops at the end of the list
    condition:(query , {getState})=>{
        const {homeProduct} = getState() as RootState;
        if(query.skip > 0 && (homeProduct.loading || homeProduct.loadingMore || !homeProduct.hasMore)){
            return false;
        }
    }
})
