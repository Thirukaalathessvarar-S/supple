import {createSlice , type PayloadAction} from '@reduxjs/toolkit'
import type {Auth , TokenPair} from '../../../interfaces/types.ts'
import {loginAdmin} from '../../asyncThunk/authThunk.ts'

// the admin session is kept apart from the shopper one , so both can stay signed in
function loadAdmin(): Auth {
    try{
        return {username:'' , email:'' , password:'' , ...JSON.parse(localStorage.getItem('admin') ?? '')};
    }
    catch{
        return {username:'' , email:'' , password:''};
    }
}

const initialState: Auth = loadAdmin();

const adminAuthSlice = createSlice({
    name:'adminAuth',
    initialState,
    reducers:{
        // another tab signed in or renewed its tokens
        addAdmin(_state , action : PayloadAction<Auth>){
            return action.payload;
        },
        clearAdmin(){
            return {username:'' , email:'' , password:''};
        },
        updateAdminTokens(state , action : PayloadAction<TokenPair>){
            state.accessToken = action.payload.accessToken;
            state.refreshToken = action.payload.refreshToken;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(loginAdmin.fulfilled , (_state , action)=>{
                return action.payload;
            })
    },
})

export const {addAdmin , clearAdmin , updateAdminTokens} = adminAuthSlice.actions
export default adminAuthSlice.reducer
