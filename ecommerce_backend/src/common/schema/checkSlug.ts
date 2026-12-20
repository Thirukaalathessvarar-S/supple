import * as yup from 'yup';

// a product address word , lower case letters , digits and dashes
export const slugSchema = yup.string().required().matches(/^[a-z0-9-]{1,90}$/, 'slug must be lower case letters, digits and dashes');
