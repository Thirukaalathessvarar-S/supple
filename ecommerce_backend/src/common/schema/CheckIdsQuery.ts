import * as yup from 'yup';

// ?ids= on GET /product/related , 1 to 20 product ids split by commas
export const idsSchema = yup.string().trim().required('ids is required').matches(/^[0-9a-fA-F]{24}(,[0-9a-fA-F]{24}){0,19}$/, 'ids must be 1 to 20 product ids split by commas');
