import {createAsyncThunk} from '@reduxjs/toolkit'
import {getNotifications , getUnreadCount , patchReadAll} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {NOTIFICATION_PAGE_SIZE , NOTIFICATION_LATEST} from '../../constants/notifications.ts'
import type {NotificationListResponse , NotificationQuery} from '../../interfaces/types.ts'

// opening the page reads them all , the list keeps its unread marks so this visit still shows what is new
export const fetchNotifications = createAsyncThunk<NotificationListResponse , NotificationQuery , {rejectValue:string}>('notification/fetchNotifications' , async (query , {rejectWithValue})=>{
    try{
        const data = await getNotifications(query.skip , NOTIFICATION_PAGE_SIZE , query.token);
        if(query.skip===0 && data.unread > 0){
            await patchReadAll(query.token);
        }
        return data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'notifications could not load'));
    }
})

// opening the bell reads them all too
export const fetchLatestNotifications = createAsyncThunk<NotificationListResponse , string , {rejectValue:string}>('notification/fetchLatestNotifications' , async (token , {rejectWithValue})=>{
    try{
        const data = await getNotifications(0 , NOTIFICATION_LATEST , token);
        if(data.unread > 0){
            await patchReadAll(token);
        }
        return data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'notifications could not load'));
    }
})

export const fetchUnreadCount = createAsyncThunk<number , string , {rejectValue:string}>('notification/fetchUnreadCount' , async (token , {rejectWithValue})=>{
    try{
        const data = await getUnreadCount(token);
        return data.data.unread;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'the unread count could not load'));
    }
})

