import {textRule} from './rules.ts'

// the shopper reads this on their order page
export const returnRejectSchema = textRule('Reason for the shopper' , 5 , 300);
