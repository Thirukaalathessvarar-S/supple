import {createSlice} from '@reduxjs/toolkit'
import {fetchLatestTestimonial , fetchTestimonials , setTestimonialStatus} from '../../asyncThunk/testimonialThunk.ts'
import type {TestimonialState} from '../../../interfaces/types.ts'

const initialState: TestimonialState = {
    items:[],
    loading:true,
    error:'',
    all:[],
    allLoading:true,
    allError:'',
    savingId:'',
}

const testimonialSlice = createSlice({
    name:'testimonial',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchLatestTestimonial.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchLatestTestimonial.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchLatestTestimonial.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchTestimonials.pending , (state)=>{
                state.allLoading = true;
                state.allError = '';
            })
            .addCase(fetchTestimonials.fulfilled , (state , action)=>{
                state.allLoading = false;
                state.all = action.payload;
            })
            .addCase(fetchTestimonials.rejected , (state , action)=>{
                state.allLoading = false;
                state.allError = action.payload ?? 'please try again';
            })
            .addCase(setTestimonialStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(setTestimonialStatus.fulfilled , (state , action)=>{
                state.savingId = '';
                const testimonial = state.all.find((item)=>item._id===action.meta.arg.id);
                if(testimonial){
                    testimonial.status = action.meta.arg.status;
                }
            })
            .addCase(setTestimonialStatus.rejected , (state)=>{
                state.savingId = '';
            })
    }
})

export default testimonialSlice.reducer
