import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
// a stream stays open until cleanup , so it lives in a hook , not a thunk
import { openShopperNotificationStream } from '../helpers/backend_helper.ts';
import { fetchShopperUnreadCount } from '../store/asyncThunk/shopperNotificationThunk.ts';
import { fetchOrders, fetchPoints } from '../store/asyncThunk/orderThunk.ts';
import { fetchMyReturns } from '../store/asyncThunk/returnRequestThunk.ts';
import { addShopperNotification, streamReconnected } from '../store/slice/shopperNotification/shopperNotificationSlice.ts';
import type { AppDispatch } from '../store/store.ts';
import type { ShopperNotification } from '../interfaces/types.ts';

// the server pushes each new notification the moment it is saved
export default function useShopperNotificationStream(token: string) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!token) {
      return;
    }
    const stream = openShopperNotificationStream(token);
    let isDropped = false;

    // the admin moved an order or a return , its status , points and refund change , so they load again
    function loadOrders() {
      dispatch(fetchOrders(token));
      dispatch(fetchMyReturns(token));
      dispatch(fetchPoints(token));
    }

    // a restock or price drop also corrects the loaded products , the slices do that on this action
    stream.onmessage = (event) => {
      const note: ShopperNotification = JSON.parse(event.data);
      dispatch(addShopperNotification(note));
      toast('New notification', { id: note._id });      // the id keeps one toast per notification
      if (note.type === 'order' || note.type === 'return') {
        loadOrders();
      }
    };

    // the server does not send again what was pushed while the stream was down , so everything it may have carried loads again
    stream.onopen = () => {
      if (!isDropped) {
        return;
      }
      isDropped = false;
      dispatch(streamReconnected());
      dispatch(fetchShopperUnreadCount(token));
      loadOrders();
    };

    // a network drop reconnects by itself , a refused token closes the stream , so this call renews the token
    stream.onerror = () => {
      isDropped = true;
      if (stream.readyState === EventSource.CLOSED) {
        dispatch(fetchShopperUnreadCount(token));
      }
    };

    return () => stream.close();
  }, [token]);
}
