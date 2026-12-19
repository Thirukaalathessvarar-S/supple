import {createSlice} from '@reduxjs/toolkit'
import {cancelReturnRequest , fetchAdminReturns , fetchMyReturns , fetchReturnEligibility , sendReturnRequest , setReturnStatus} from '../../asyncThunk/returnRequestThunk.ts'
import type {ReturnRequestState} from '../../../interfaces/types.ts'

const initialState: ReturnRequestState = {
    items:[],
    eligibility:null,
    eligibilityLoading:false,
    all:[],
    allLoading:true,
    allError:'',
    savingId:'',
}

const returnRequestSlice = createSlice({
    name:'returnRequest',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchMyReturns.fulfilled , (state , action)=>{
                state.items = action.payload;
            })
            .addCase(fetchReturnEligibility.pending , (state)=>{
                state.eligibility = null;
                state.eligibilityLoading = true;
            })
            .addCase(fetchReturnEligibility.fulfilled , (state , action)=>{
                state.eligibilityLoading = false;
                state.eligibility = action.payload;
            })
            .addCase(fetchReturnEligibility.rejected , (state)=>{
                state.eligibilityLoading = false;
            })
            .addCase(sendReturnRequest.pending , (state , action)=>{
                state.savingId = action.meta.arg.body.orderId;
            })
            .addCase(sendReturnRequest.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items.unshift(action.payload);
                // the units changed , the old answer is stale
                state.eligibility = null;
            })
            .addCase(sendReturnRequest.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(cancelReturnRequest.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(cancelReturnRequest.fulfilled , (state , action)=>{
                state.savingId = '';
                const index = state.items.findIndex((item)=>item._id===action.payload._id);
                if(index!==-1){
                    state.items[index] = action.payload;
                }
                state.eligibility = null;
            })
            .addCase(cancelReturnRequest.rejected , (state)=>{
                state.savingId = '';
            })
            .addCase(fetchAdminReturns.pending , (state)=>{
                state.allLoading = true;
                state.allError = '';
            })
            .addCase(fetchAdminReturns.fulfilled , (state , action)=>{
                state.allLoading = false;
                state.all = action.payload;
            })
            .addCase(fetchAdminReturns.rejected , (state , action)=>{
                state.allLoading = false;
                state.allError = action.payload ?? 'please try again';
            })
            .addCase(setReturnStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(setReturnStatus.fulfilled , (state , action)=>{
                state.savingId = '';
                const index = state.all.findIndex((item)=>item._id===action.payload._id);
                if(index!==-1){
                    state.all[index] = action.payload;
                }
            })
            .addCase(setReturnStatus.rejected , (state)=>{
                state.savingId = '';
            })
    },
})

export default returnRequestSlice.reducer
