import {createSlice} from '@reduxjs/toolkit'
import {fetchAdminProductPage , saveProduct , removeProduct , runProductImport} from '../../asyncThunk/adminProductThunk.ts'
import type {AdminProductPageState} from '../../../interfaces/types.ts'

// loading starts true , the page fetches on mount
const initialState: AdminProductPageState = {
    items:[],
    total:0,
    page:1,
    totalPages:1,
    loading:true,
    error:'',
    latestRequestId:'',
    saving:false,
    savingId:'',
    saveStatus:'idle',
    saveError:'',
    removeStatus:'idle',
    importStatus:'idle',
    importResult:null,
    importError:''
}

const adminProductPageSlice = createSlice({
    name:'adminProductPage',
    initialState,
    reducers:{
        // a form resets it when it opens and when it closes , so an old 'saved' never fires again
        resetSaveStatus(state){
            state.saveStatus = 'idle';
            state.saveError = '';
        },
        resetRemoveStatus(state){
            state.removeStatus = 'idle';
        },
        // the import window starts empty each time it opens
        resetImport(state){
            state.importStatus = 'idle';
            state.importResult = null;
            state.importError = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAdminProductPage.pending , (state , action)=>{
                // the newest request wins , an older one's answer is dropped below
                state.latestRequestId = action.meta.requestId;
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminProductPage.fulfilled , (state , action)=>{
                if(action.meta.requestId!==state.latestRequestId){
                    return;      // an older page or search
                }
                state.items = action.payload.data;
                state.total = action.payload.total;
                state.page = action.payload.page;
                state.totalPages = action.payload.totalPages;
                state.loading = false;
            })
            .addCase(fetchAdminProductPage.rejected , (state , action)=>{
                if(action.meta.aborted || action.meta.requestId!==state.latestRequestId){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(saveProduct.pending , (state)=>{
                state.saving = true;
                state.saveStatus = 'saving';
                state.saveError = '';
            })
            .addCase(saveProduct.fulfilled , (state)=>{
                state.saving = false;
                // a form that closed before the answer set it back to idle , so it stays idle
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'saved';
                }
            })
            .addCase(saveProduct.rejected , (state , action)=>{
                state.saving = false;
                state.saveError = action.payload ?? 'please try again';
                if(state.saveStatus==='saving'){
                    state.saveStatus = 'failed';
                }
            })
            .addCase(removeProduct.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
                state.removeStatus = 'saving';
            })
            .addCase(removeProduct.fulfilled , (state , action)=>{
                state.savingId = '';
                state.items = state.items.filter((item)=>item._id!==action.meta.arg.id);
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'saved';
                }
            })
            .addCase(removeProduct.rejected , (state)=>{
                state.savingId = '';
                if(state.removeStatus==='saving'){
                    state.removeStatus = 'failed';
                }
            })
            .addCase(runProductImport.pending , (state , action)=>{
                state.importStatus = action.meta.arg.body.dryRun ? 'checking' : 'adding';
                state.importError = '';
            })
            .addCase(runProductImport.fulfilled , (state , action)=>{
                state.importStatus = action.meta.arg.body.dryRun ? 'checked' : 'added';
                state.importResult = action.payload;
            })
            .addCase(runProductImport.rejected , (state , action)=>{
                state.importStatus = 'failed';
                state.importError = action.payload ?? 'please try again';
            })
    },
})

export const {resetSaveStatus , resetRemoveStatus , resetImport} = adminProductPageSlice.actions
export default adminProductPageSlice.reducer
