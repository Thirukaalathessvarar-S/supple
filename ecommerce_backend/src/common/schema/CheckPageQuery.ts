import * as yup from 'yup';

// ?skip= and ?limit= on product lists , no limit means the whole list as before
export const skipSchema = yup.number().typeError('skip must be a number').integer('skip must be a whole number').min(0, 'skip must be at least 0').default(0);

export const pageLimitSchema = yup.number().typeError('limit must be a number').integer('limit must be a whole number').min(1, 'limit must be at least 1').max(24, 'limit must be at most 24');
