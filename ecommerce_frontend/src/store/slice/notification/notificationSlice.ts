import {createSlice} from '@reduxjs/toolkit'
import {fetchNotifications , fetchLatestNotifications , fetchUnreadCount} from '../../asyncThunk/notificationThunk.ts'
import type {NotificationState} from '../../../interfaces/types.ts'

const initialState: NotificationState = {
    items:[],
    latest:[],
    unread:0,
    total:0,
    hasMore:false,
    loading:true,
    latestLoading:true,
    error:'',
    unreadLoaded:false,
    arrivals:0
}

const notificationSlice = createSlice({
    name:'notification',
    initialState,
    reducers:{
        // the stream sent a new one , the dot shows and the open lists load again
        notificationArrived:(state)=>{
            state.unread = state.unread + 1;
            state.arrivals = state.arrivals + 1;
        },
        // pushes sent while the stream was down are not sent again , so the lists load again
        adminStreamReconnected:(state)=>{
            state.arrivals = state.arrivals + 1;
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchNotifications.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchNotifications.fulfilled , (state , action)=>{
                state.loading = false;
                // a new notification shifts the pages , so one already shown can come back
                const fresh = action.payload.data.filter((note)=>!state.items.some((item)=>item._id===note._id));
                state.items = action.meta.arg.skip===0 ? action.payload.data : [...state.items , ...fresh];
                state.total = action.payload.total;
                state.unread = action.meta.arg.skip===0 ? 0 : action.payload.unread;      // the thunk read them all
                state.unreadLoaded = true;
                state.hasMore = action.payload.hasMore;
            })
            .addCase(fetchNotifications.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'please try again';
            })
            .addCase(fetchLatestNotifications.pending , (state)=>{
                state.latestLoading = true;
            })
            .addCase(fetchLatestNotifications.fulfilled , (state , action)=>{
                state.latestLoading = false;
                state.latest = action.payload.data;
                state.unread = 0;      // the thunk read them all
                state.unreadLoaded = true;
            })
            .addCase(fetchLatestNotifications.rejected , (state)=>{
                state.latestLoading = false;
            })
            .addCase(fetchUnreadCount.fulfilled , (state , action)=>{
                if(state.unreadLoaded && action.payload > state.unread){
                    state.arrivals = state.arrivals + 1;
                }
                state.unread = action.payload;
                state.unreadLoaded = true;
            })
    },
})

export default notificationSlice.reducer
export const {notificationArrived , adminStreamReconnected} = notificationSlice.actions
