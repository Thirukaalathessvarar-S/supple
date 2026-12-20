import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getShopperNotifications , getShopperUnreadCount , patchShopperReadAll , deleteShopperNotifications} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {SHOPPER_NOTIFICATION_PAGE_SIZE} from '../../constants/notifications.ts'
import type {NotificationQuery , ReadAllResponse , ShopperNotificationListResponse} from '../../interfaces/types.ts'

// opening the tab reads them all , the list keeps its unread marks so this visit still shows what is new
export const fetchShopperNotifications = createAsyncThunk<ShopperNotificationListResponse , NotificationQuery , {rejectValue:string}>('shopperNotification/fetchShopperNotifications' , async (query , {rejectWithValue})=>{
    try{
        const data = await getShopperNotifications(query.skip , SHOPPER_NOTIFICATION_PAGE_SIZE , query.token);
        if(query.skip===0 && data.unread > 0){
            await patchShopperReadAll(query.token);
        }
        return data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'notifications could not load'));
    }
})

export const fetchShopperUnreadCount = createAsyncThunk<number , string , {rejectValue:string}>('shopperNotification/fetchShopperUnreadCount' , async (token , {rejectWithValue})=>{
    try{
        const data = await getShopperUnreadCount(token);
        return data.data.unread;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'the unread count could not load'));
    }
})

// the tab is open when a new one arrives , so the shopper has seen it
export const readShopperNotifications = createAsyncThunk<ReadAllResponse , string , {rejectValue:string}>('shopperNotification/readShopperNotifications' , async (token , {rejectWithValue})=>{
    try{
        return await patchShopperReadAll(token);
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not mark the notifications as read'));
    }
})

// the whole list goes , the tab and the bell are empty right after
export const clearAllShopperNotifications = createAsyncThunk<ReadAllResponse , string , {rejectValue:string}>('shopperNotification/clearAllShopperNotifications' , async (token , {rejectWithValue})=>{
    try{
        const data = await deleteShopperNotifications(token);
        toast.success(data.message);
        return data;
    }
    catch(err){
        const message = errorMessage(err , 'could not clear the notifications');
        toast.error(message);
        return rejectWithValue(message);
    }
})
