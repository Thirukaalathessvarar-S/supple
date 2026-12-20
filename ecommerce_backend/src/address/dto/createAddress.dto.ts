import * as yup from 'yup';
import { addressFields, addressLabels } from '../../common/schema/addressFields.js';

export const createAddressSchema = yup.object({
    ...addressFields,
    label: yup.string().oneOf(addressLabels, 'label must be home, work or other').default('home'),
}).noUnknown();

export class createAddressDto {
    label: 'home' | 'work' | 'other';
    name: string;
    phone: string;
    address: string;
    landmark: string;
    city: string;
    state: string;
    pincode: string;
}
