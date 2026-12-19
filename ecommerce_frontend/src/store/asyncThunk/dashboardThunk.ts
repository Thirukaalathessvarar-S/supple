import {createAsyncThunk} from '@reduxjs/toolkit'
import {getUsers , getTodayStats} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {TodayStats , UserSummary , UserCounts} from '../../interfaces/types.ts'

// the dashboard only shows how many accounts there are and how many are new
export const fetchUserCount = createAsyncThunk<UserCounts , string , {rejectValue:string}>('dashboard/fetchUserCount' , async (token , {rejectWithValue})=>{
    try{
        const data = await getUsers(token);
        const users: UserSummary[] = data.data;
        const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        return {total:users.length , newThisWeek:users.filter((user)=>new Date(user.createdAt).getTime() > weekAgo).length};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'users could not load'));
    }
})

export const fetchTodayStats = createAsyncThunk<TodayStats , string , {rejectValue:string}>('dashboard/fetchTodayStats' , async (token , {rejectWithValue})=>{
    try{
        const data = await getTodayStats(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'today could not load'));
    }
})
