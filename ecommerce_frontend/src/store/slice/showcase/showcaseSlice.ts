import {createSlice} from '@reduxjs/toolkit'
import {fetchShowcase , saveShowcase} from '../../asyncThunk/showcaseThunk.ts'
import type {ShowcaseState} from '../../../interfaces/types.ts'

const initialState: ShowcaseState = {
    showcase:null,
    loading:false,
    error:'',
    saving:false
}

const showcaseSlice = createSlice({
    name:'showcase',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchShowcase.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchShowcase.fulfilled , (state , action)=>{
                state.loading = false;
                state.showcase = action.payload;
            })
            .addCase(fetchShowcase.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(saveShowcase.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveShowcase.fulfilled , (state , action)=>{
                state.saving = false;
                state.showcase = action.payload;
            })
            .addCase(saveShowcase.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export default showcaseSlice.reducer
