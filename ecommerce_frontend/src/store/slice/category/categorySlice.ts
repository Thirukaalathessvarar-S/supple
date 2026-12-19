import {createSlice} from '@reduxjs/toolkit'
import {fetchCategories , fetchTrendingCategories , saveCategory , removeCategory} from '../../asyncThunk/categoryThunk.ts'
import type {CategoryState} from '../../../interfaces/types.ts'

const initialState: CategoryState = {
    items:[],
    loading:true,
    error:'',
    trending:[],
    trendingLoading:true,
    saving:false,
    savingId:'',
    saveStatus:'idle',
    saveError:'',
    removeStatus:'idle'
}

const categorySlice = createSlice({
    name:'category',
    initialState,
    reducers:{
        // a form resets it when it opens and when it closes , so an old 'saved' never fires again
        resetSaveStatus(state){
            state.saveStatus = 'idle';
            state.saveError = '';
        },
        resetRemoveStatus(state){
            state.removeStatus = 'idle';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCategories.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCategories.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchCategories.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchTrendingCategories.pending , (state)=>{
                state.trendingLoading = true;
            })
            .addCase(fetchTrendingCategories.fulfilled , (state , action)=>{
                state.trendingLoading = false;
                state.trending = action.payload;
            })
            .addCase(fetchTrendingCategories.rejected , (state)=>{
                state.trendingLoading = false;
            })
            .addCase(saveCategory.pending , (state)=>{
                state.saving = true;
                state.saveStatus = 'saving';
                state.saveError = '';
            })
            .addCase(saveCategory.fulfilled , (state)=>{
                state.saving = false;
                // a form that closed before the answer set it back to idle , so it stays idle
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'saved';
                }
            })
            .addCase(saveCategory.rejected , (state , action)=>{
                state.saving = false;
                state.saveError = action.payload ?? 'please try again';
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'failed';
                }
            })
            .addCase(removeCategory.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
                state.removeStatus = 'saving';
            })
            .addCase(removeCategory.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = state.items.filter((item)=>item._id!==action.meta.arg.id);
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'saved';
                }
            })
            .addCase(removeCategory.rejected , (state)=>{
                state.savingId = '';
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'failed';
                }
            })
    },
})

export const {resetSaveStatus , resetRemoveStatus} = categorySlice.actions
export default categorySlice.reducer
