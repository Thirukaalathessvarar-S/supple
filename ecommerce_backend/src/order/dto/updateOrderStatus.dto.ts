import * as yup from 'yup';
import { cancelReasons } from '../../common/utils/cancelReasons.js';

// a cancel says why , a shipment may say which courier and its tracking number
export const updateOrderStatusSchema = yup.object({
    status: yup.string().oneOf(['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']).required(),
    // a cancel without one reads as other
    cancelReason: yup.string().oneOf(cancelReasons),
    courier: yup.string().trim().max(40),
    trackingNumber: yup.string().trim().max(40),
}).noUnknown();

export class updateOrderStatusDto {
    status: 'placed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled';
    cancelReason?: string;
    courier?: string;
    trackingNumber?: string;
}
