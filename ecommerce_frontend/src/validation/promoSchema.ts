import * as yup from 'yup'
import {optionalText , optionalNumber , hasDecimals} from './rules.ts'

export const promoSchema = yup.object({
    code:yup.string().trim().uppercase().required('Code is required').matches(/^[A-Z0-9]{4,20}$/ , 'Code must be 4 to 20 letters or numbers'),
    type:yup.string().required('Type is required').oneOf(['percent' , 'flat'] , 'Type must be percent or flat'),
    value:optionalNumber('Value').required('Value is required').positive('Value must be more than 0')
        .test('value-rule' , 'Value is not valid' , function(value){
            if(value===undefined){
                return true;
            }
            if(this.parent.type==='percent' && (!Number.isInteger(value) || value < 1 || value > 90)){
                return this.createError({message:'Value must be a whole number from 1 to 90 for a percent code'});
            }
            if(this.parent.type==='flat' && !hasDecimals(value , 2)){
                return this.createError({message:'Value can have at most 2 decimals'});
            }
            return true;
        }),
    maxDiscount:optionalNumber('Max discount').positive('Max discount must be more than 0')
        .test('decimals' , 'Max discount can have at most 2 decimals' , (value)=>hasDecimals(value , 2)),
    minOrder:optionalNumber('Min order').min(0 , 'Min order must be 0 or more').default(0)
        .test('decimals' , 'Min order can have at most 2 decimals' , (value)=>hasDecimals(value , 2)),
    startsAt:yup.string().required('Starts is required'),
    endsAt:yup.string().required('Ends is required').test('after' , 'Ends at must not be before starts at' , function(value){
        return !value || !this.parent.startsAt || value >= this.parent.startsAt;
    }),
    usageLimit:optionalNumber('Usage limit').integer('Usage limit must be a whole number').min(1 , 'Usage limit must be at least 1'),
    perUserLimit:optionalNumber('Per user limit').required('Per user limit is required').integer('Per user limit must be a whole number').min(1 , 'Per user limit must be at least 1'),
    description:optionalText('Description' , 120)
})
