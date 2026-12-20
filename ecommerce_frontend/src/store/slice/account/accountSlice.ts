import {createSlice} from '@reduxjs/toolkit'
import {loginUser , registerUser , loginAdmin , changeUsername , changePassword , sendResetLink , resetPassword , deleteAccount} from '../../asyncThunk/authThunk.ts'
import type {AccountState} from '../../../interfaces/types.ts'

// the login , register and account forms wait here , auth and adminAuth only keep the session
const initialState: AccountState = {
    loginStatus:'idle',
    registerStatus:'idle',
    adminLoginStatus:'idle',
    usernameStatus:'idle',
    passwordStatus:'idle',
    forgotStatus:'idle',
    resetStatus:'idle',
    passwordError:'',
    currentPasswordError:'',
    deleteStatus:'idle',
    deleteError:'',
    error:''
}

const accountSlice = createSlice({
    name:'account',
    initialState,
    // each form resets its own status when it opens and when it closes , so an old 'saved' never fires again
    reducers:{
        resetLoginStatus(state){
            state.loginStatus = 'idle';
        },
        resetRegisterStatus(state){
            state.registerStatus = 'idle';
        },
        resetAdminLoginStatus(state){
            state.adminLoginStatus = 'idle';
        },
        resetUsernameStatus(state){
            state.usernameStatus = 'idle';
        },
        resetPasswordStatus(state){
            state.passwordStatus = 'idle';
            state.passwordError = '';
            state.currentPasswordError = '';
        },
        resetForgotStatus(state){
            state.forgotStatus = 'idle';
        },
        resetResetStatus(state){
            state.resetStatus = 'idle';
            state.error = '';
        },
        // typing a new password clears the same password message
        clearPasswordError(state){
            state.passwordError = '';
        },
        clearCurrentPasswordError(state){
            state.currentPasswordError = '';
        },
        resetDeleteStatus(state){
            state.deleteStatus = 'idle';
            state.deleteError = '';
        },
        clearDeleteError(state){
            state.deleteError = '';
        }
    },
    // a form that closed before the answer set its status back to idle , so it stays idle
    extraReducers:(builder)=>{
        builder
            .addCase(loginUser.pending , (state)=>{
                state.loginStatus = 'saving';
                state.error = '';
            })
            .addCase(loginUser.fulfilled , (state)=>{
                if(state.loginStatus==='saving'){
                    state.loginStatus = 'saved';
                }
            })
            .addCase(loginUser.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.loginStatus==='saving'){
                    state.loginStatus = 'failed';
                }
            })
            .addCase(registerUser.pending , (state)=>{
                state.registerStatus = 'saving';
                state.error = '';
            })
            .addCase(registerUser.fulfilled , (state)=>{
                if(state.registerStatus==='saving'){
                    state.registerStatus = 'saved';
                }
            })
            .addCase(registerUser.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.registerStatus==='saving'){
                    state.registerStatus = 'failed';
                }
            })
            .addCase(loginAdmin.pending , (state)=>{
                state.adminLoginStatus = 'saving';
                state.error = '';
            })
            .addCase(loginAdmin.fulfilled , (state)=>{
                if(state.adminLoginStatus==='saving'){
                    state.adminLoginStatus = 'saved';
                }
            })
            .addCase(loginAdmin.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.adminLoginStatus==='saving'){
                    state.adminLoginStatus = 'failed';
                }
            })
            .addCase(changeUsername.pending , (state)=>{
                state.usernameStatus = 'saving';
                state.error = '';
            })
            .addCase(changeUsername.fulfilled , (state)=>{
                if(state.usernameStatus==='saving'){
                    state.usernameStatus = 'saved';
                }
            })
            .addCase(changeUsername.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.usernameStatus==='saving'){
                    state.usernameStatus = 'failed';
                }
            })
            .addCase(sendResetLink.pending , (state)=>{
                state.forgotStatus = 'saving';
                state.error = '';
            })
            .addCase(sendResetLink.fulfilled , (state)=>{
                if(state.forgotStatus==='saving'){
                    state.forgotStatus = 'saved';
                }
            })
            .addCase(sendResetLink.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.forgotStatus==='saving'){
                    state.forgotStatus = 'failed';
                }
            })
            .addCase(resetPassword.pending , (state)=>{
                state.resetStatus = 'saving';
                state.error = '';
            })
            .addCase(resetPassword.fulfilled , (state)=>{
                if(state.resetStatus==='saving'){
                    state.resetStatus = 'saved';
                }
            })
            .addCase(resetPassword.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
                if(state.resetStatus==='saving'){
                    state.resetStatus = 'failed';
                }
            })
            .addCase(deleteAccount.pending , (state)=>{
                state.deleteStatus = 'saving';
                state.deleteError = '';
            })
            .addCase(deleteAccount.fulfilled , (state)=>{
                if(state.deleteStatus==='saving'){
                    state.deleteStatus = 'saved';
                }
            })
            .addCase(deleteAccount.rejected , (state , action)=>{
                state.deleteError = action.payload ?? 'please try again';
                if(state.deleteStatus==='saving'){
                    state.deleteStatus = 'failed';
                }
            })
            .addCase(changePassword.pending , (state)=>{
                state.passwordStatus = 'saving';
                state.passwordError = '';
                state.currentPasswordError = '';
                state.error = '';
            })
            .addCase(changePassword.fulfilled , (state)=>{
                if(state.passwordStatus==='saving'){
                    state.passwordStatus = 'saved';
                }
            })
            .addCase(changePassword.rejected , (state , action)=>{
                state.error = action.payload?.message ?? 'please try again';
                state.passwordError = action.payload?.isSamePassword ? action.payload.message : '';
                state.currentPasswordError = action.payload?.isWrongCurrent ? action.payload.message : '';
                if(state.passwordStatus==='saving'){
                    state.passwordStatus = 'failed';
                }
            })
    },
})

export const {resetLoginStatus , resetRegisterStatus , resetAdminLoginStatus , resetUsernameStatus , resetPasswordStatus , resetForgotStatus , resetResetStatus , clearPasswordError , clearCurrentPasswordError , resetDeleteStatus , clearDeleteError} = accountSlice.actions
export default accountSlice.reducer
