import {createSlice , type PayloadAction} from '@reduxjs/toolkit'
import type {Auth , TokenPair} from '../../../interfaces/types.ts'
import {loginUser , registerUser , changeUsername , changePassword} from '../../asyncThunk/authThunk.ts'

function loadUser(): Auth {
    try{
        return {username:'' , email:'' , password:'' , ...JSON.parse(localStorage.getItem('user') ?? '')};
    }
    catch{
        return {username:'' , email:'' , password:''};
    }
}

const initialState: Auth = loadUser();

const authSlice = createSlice({
    name:'auth',
    initialState,
    reducers:{
        addUser(_state , action : PayloadAction<Auth>){  //action creator
           return action.payload;
        },
        clearUser(){
            return {username:'' , email:'' , password:''};
        },
        updateTokens(state , action : PayloadAction<TokenPair>){
            state.accessToken = action.payload.accessToken;
            state.refreshToken = action.payload.refreshToken;
        }
    },
    // only fulfilled changes the session , the form keeps its own error and the whole slice is saved to localStorage , so no loading flag here
    extraReducers:(builder)=>{
        builder
            .addCase(loginUser.fulfilled , (_state , action)=>{
                return action.payload;
            })
            .addCase(registerUser.fulfilled , (_state , action)=>{
                return action.payload;
            })
            .addCase(changeUsername.fulfilled , (state , action)=>{
                state.username = action.payload.data.name;
            })
            .addCase(changePassword.fulfilled , (state , action)=>{
                state.accessToken = action.payload.data.accessToken;
                state.refreshToken = action.payload.data.refreshToken;
            })
    },
})

export const {addUser , clearUser , updateTokens} = authSlice.actions
export default authSlice.reducer
