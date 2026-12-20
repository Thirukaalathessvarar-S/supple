import * as yup from 'yup';
import { addressFields, addressLabels } from '../../common/schema/addressFields.js';

// the same rules as create , every field optional , no defaults so a missing field is left as it is
export const updateAddressSchema = yup.object({
    name: addressFields.name.default(undefined),
    phone: addressFields.phone.optional(),
    address: addressFields.address.optional(),
    landmark: addressFields.landmark.default(undefined),
    city: addressFields.city.optional(),
    state: addressFields.state.optional(),
    pincode: addressFields.pincode.optional(),
    label: yup.string().oneOf(addressLabels, 'label must be home, work or other'),
}).noUnknown().test('not-empty', 'Send at least one field to update', (body) => Object.values(body ?? {}).some((value) => value !== undefined));

export class updateAddressDto {
    label?: 'home' | 'work' | 'other';
    name?: string;
    phone?: string;
    address?: string;
    landmark?: string;
    city?: string;
    state?: string;
    pincode?: string;
}
