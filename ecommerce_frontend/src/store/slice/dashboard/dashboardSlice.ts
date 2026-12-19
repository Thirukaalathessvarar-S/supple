import {createSlice} from '@reduxjs/toolkit'
import {fetchUserCount , fetchTodayStats} from '../../asyncThunk/dashboardThunk.ts'
import type {DashboardState} from '../../../interfaces/types.ts'

const initialState: DashboardState = {
    userCount:0,
    newUserCount:0,
    todayStats:null,
    error:'',
    statsError:''
}

const dashboardSlice = createSlice({
    name:'dashboard',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchUserCount.pending , (state)=>{
                state.error = '';
            })
            .addCase(fetchUserCount.fulfilled , (state , action)=>{
                state.userCount = action.payload.total;
                state.newUserCount = action.payload.newThisWeek;
            })
            .addCase(fetchUserCount.rejected , (state , action)=>{
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchTodayStats.pending , (state)=>{
                state.statsError = '';
            })
            .addCase(fetchTodayStats.fulfilled , (state , action)=>{
                state.todayStats = action.payload;
            })
            .addCase(fetchTodayStats.rejected , (state , action)=>{
                state.statsError = action.payload ?? 'please try again';
            })
    },
})

export default dashboardSlice.reducer
