import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
// a stream stays open until cleanup , so it lives in a hook , not a thunk
import { openNotificationStream } from '../helpers/backend_helper.ts';
import { fetchUnreadCount } from '../store/asyncThunk/notificationThunk.ts';
import { notificationArrived, adminStreamReconnected } from '../store/slice/notification/notificationSlice.ts';
import type { AppDispatch } from '../store/store.ts';

// the server pushes each new order , review and return the moment it is saved
export default function useAdminNotificationStream(token: string) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!token) {
      return;
    }
    const stream = openNotificationStream(token);
    let isDropped = false;

    stream.onmessage = () => {
      dispatch(notificationArrived());
    };

    // the server does not send again what was pushed while the stream was down , so the count and lists load again
    stream.onopen = () => {
      if (!isDropped) {
        return;
      }
      isDropped = false;
      dispatch(fetchUnreadCount(token));
      dispatch(adminStreamReconnected());
    };

    // a network drop reconnects by itself , a refused token closes the stream , so this call renews the token
    stream.onerror = () => {
      isDropped = true;
      if (stream.readyState === EventSource.CLOSED) {
        dispatch(fetchUnreadCount(token));
      }
    };

    return () => stream.close();
  }, [token]);
}
