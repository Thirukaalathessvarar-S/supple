import {requiredNumber} from './rules.ts'

// one field , so the schema is the number itself
export const settingSchema = requiredNumber('Free delivery amount').required('Free delivery amount is required').min(0 , 'Free delivery amount can not be negative').max(1000000 , 'Free delivery amount must be at most 1000000');

// one field , 0 turns the limit off
export const codLimitSchema = requiredNumber('Cash on delivery limit').required('Cash on delivery limit is required').min(0 , 'Cash on delivery limit can not be negative').max(1000000 , 'Cash on delivery limit must be at most 1000000');
