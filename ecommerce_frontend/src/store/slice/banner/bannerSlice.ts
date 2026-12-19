import {createSlice} from '@reduxjs/toolkit'
import {fetchBanners , saveBanner , removeBanner} from '../../asyncThunk/bannerThunk.ts'
import type {BannerState} from '../../../interfaces/types.ts'

const initialState: BannerState = {
    items:[],
    loading:true,
    error:'',
    saving:false,
    savingId:'',
    saveStatus:'idle',
    saveError:'',
    removeStatus:'idle'
}

const bannerSlice = createSlice({
    name:'banner',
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
            .addCase(fetchBanners.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchBanners.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchBanners.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(saveBanner.pending , (state)=>{
                state.saving = true;
                state.saveStatus = 'saving';
                state.saveError = '';
            })
            .addCase(saveBanner.fulfilled , (state)=>{
                state.saving = false;
                // a form that closed before the answer set it back to idle , so it stays idle
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'saved';
                }
            })
            .addCase(saveBanner.rejected , (state , action)=>{
                state.saving = false;
                state.saveError = action.payload ?? 'please try again';
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'failed';
                }
            })
            .addCase(removeBanner.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
                state.removeStatus = 'saving';
            })
            .addCase(removeBanner.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = state.items.filter((item)=>item._id!==action.meta.arg.id);
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'saved';
                }
            })
            .addCase(removeBanner.rejected , (state)=>{
                state.savingId = '';
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'failed';
                }
            })
    },
})

export const {resetSaveStatus , resetRemoveStatus} = bannerSlice.actions
export default bannerSlice.reducer
