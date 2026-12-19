import {createSlice} from '@reduxjs/toolkit'
import {fetchAddresses , saveAddress , makeDefaultAddress , removeAddress} from '../../asyncThunk/addressThunk.ts'
import type {AddressState} from '../../../interfaces/types.ts'

const initialState: AddressState = {
    items:[],
    loading:false,
    saving:false,
    savingId:'',
    saveStatus:'idle',
    saveError:''
}

const addressSlice = createSlice({
    name:'address',
    initialState,
    reducers:{
        clearAddresses(){
            return initialState;
        },
        // a form resets it when it opens and when it closes , so an old 'saved' never fires again
        resetSaveStatus(state){
            state.saveStatus = 'idle';
            state.saveError = '';
        }
    },
    // every write answers with the whole list , so no second request is needed
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAddresses.pending , (state)=>{
                state.loading = true;
            })
            .addCase(fetchAddresses.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchAddresses.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
            })
            .addCase(saveAddress.pending , (state)=>{
                state.saving = true;
                state.saveStatus = 'saving';
                state.saveError = '';
            })
            .addCase(saveAddress.fulfilled , (state , action)=>{
                state.saving = false;
                state.items = action.payload.data;
                // a form that closed before the answer set it back to idle , so it stays idle
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'saved';
                }
            })
            .addCase(saveAddress.rejected , (state , action)=>{
                state.saving = false;
                state.saveError = action.payload ?? 'please try again';
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'failed';
                }
            })
            .addCase(makeDefaultAddress.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(makeDefaultAddress.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = action.payload.data;
            })
            .addCase(makeDefaultAddress.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(removeAddress.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(removeAddress.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = action.payload.data;
            })
            .addCase(removeAddress.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export const {clearAddresses , resetSaveStatus} = addressSlice.actions
export default addressSlice.reducer
