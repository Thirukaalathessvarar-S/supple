import { addressFields } from '../../common/schema/addressFields.js';

// :pincode on GET /pincode/:pincode , the same 6 digit rule an address has
export const pincodeParamSchema = addressFields.pincode;
