import {createSlice} from '@reduxjs/toolkit'
import {fetchReviews , fetchLatestReviews , sendReview , setReviewStatus , setReviewsStatus} from '../../asyncThunk/reviewThunk.ts'
import type {ReviewState} from '../../../interfaces/types.ts'

const initialState: ReviewState = {
    items:[],
    loading:true,
    error:'',
    latest:[],
    latestLoading:true,
    saving:false,
    savingId:'',
    sendStatus:'idle'
}

const reviewSlice = createSlice({
    name:'review',
    initialState,
    reducers:{
        // the review modal resets it when it opens and when it closes
        resetSendStatus(state){
            state.sendStatus = 'idle';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchReviews.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchReviews.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchReviews.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchLatestReviews.pending , (state)=>{
                state.latestLoading = true;
            })
            .addCase(fetchLatestReviews.fulfilled , (state , action)=>{
                state.latestLoading = false;
                state.latest = action.payload;
            })
            .addCase(fetchLatestReviews.rejected , (state)=>{
                state.latestLoading = false;
            })
            .addCase(sendReview.pending , (state)=>{
                state.saving = true;
                state.sendStatus = 'saving';
            })
            .addCase(sendReview.fulfilled , (state)=>{
                state.saving = false;
                if(state.sendStatus==='saving'){
                    state.sendStatus = 'saved';
                }
            })
            .addCase(sendReview.rejected , (state)=>{
                state.saving = false;
                if(state.sendStatus==='saving'){
                    state.sendStatus = 'failed';
                }
            })
            .addCase(setReviewStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(setReviewStatus.fulfilled , (state , action)=>{
                state.savingId = '';
                const review = state.items.find((item)=>item._id===action.meta.arg.id);
                if(review){
                    review.status = action.meta.arg.status;
                }
            })
            .addCase(setReviewStatus.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(setReviewsStatus.pending , (state)=>{
                state.saving = true;
            })
            .addCase(setReviewsStatus.fulfilled , (state , action)=>{
                state.saving = false;
                state.items.forEach((item)=>{
                    if(action.meta.arg.ids.includes(item._id)){
                        item.status = action.meta.arg.status;
                    }
                });
            })
            .addCase(setReviewsStatus.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export const {resetSendStatus} = reviewSlice.actions
export default reviewSlice.reducer
