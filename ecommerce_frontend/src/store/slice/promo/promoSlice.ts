import {createSlice} from '@reduxjs/toolkit'
import {fetchPromos , savePromo , removePromo} from '../../asyncThunk/promoThunk.ts'
import type {PromoState} from '../../../interfaces/types.ts'

const initialState: PromoState = {
    items:[],
    loading:true,
    error:'',
    saving:false,
    savingId:'',
    saveStatus:'idle',
    saveError:'',
    removeStatus:'idle',
    codeError:''
}

const promoSlice = createSlice({
    name:'promo',
    initialState,
    reducers:{
        // a form resets it when it opens and when it closes , so an old 'saved' never fires again
        resetSaveStatus(state){
            state.saveStatus = 'idle';
            state.saveError = '';
            state.codeError = '';
        },
        resetRemoveStatus(state){
            state.removeStatus = 'idle';
        },
        // typing in the code box clears the taken code message
        clearCodeError(state){
            state.codeError = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchPromos.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPromos.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchPromos.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(savePromo.pending , (state)=>{
                state.saving = true;
                state.saveStatus = 'saving';
                state.saveError = '';
            })
            .addCase(savePromo.fulfilled , (state)=>{
                state.saving = false;
                // a form that closed before the answer set it back to idle , so it stays idle
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'saved';
                }
            })
            .addCase(savePromo.rejected , (state , action)=>{
                state.saving = false;
                state.saveError = action.payload?.message ?? 'please try again';
                state.codeError = action.payload?.isTaken ? action.payload.message : '';
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'failed';
                }
            })
            .addCase(removePromo.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
                state.removeStatus = 'saving';
            })
            .addCase(removePromo.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = state.items.filter((item)=>item._id!==action.meta.arg.id);
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'saved';
                }
            })
            .addCase(removePromo.rejected , (state)=>{
                state.savingId = '';
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'failed';
                }
            })
    },
})

export const {resetSaveStatus , resetRemoveStatus , clearCodeError} = promoSlice.actions
export default promoSlice.reducer
