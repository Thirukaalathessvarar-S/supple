import * as yup from 'yup';

// ?limit= on GET /product/:id/bought-together and GET /product/related , 1 to 4 , 4 when missing
export const boughtTogetherLimitSchema = yup.number().typeError('limit must be a number').integer('limit must be a whole number').min(1, 'limit must be at least 1').max(4, 'limit must be at most 4').default(4);
