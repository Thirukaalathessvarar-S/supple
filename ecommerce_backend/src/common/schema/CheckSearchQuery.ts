import * as yup from 'yup';

// any text , it is escaped before it goes into the $regex
export const searchSchema = yup.string().trim().required('search is required').max(50, 'search must be at most 50 characters');
