import * as yup from 'yup';
import { addressFields } from '../../common/schema/addressFields.js';

// ?pincode= on GET /order/delivery-estimate
export const deliveryEstimateSchema = yup.object({
    pincode: addressFields.pincode,
}).noUnknown();

export class deliveryEstimateDto {
    pincode: string;
}
