import * as yup from 'yup'
import {textRule , optionalText , requiredNumber , optionalNumber , sizeRule , hasDecimals} from './rules.ts'
import {splitTags} from '../utils/splitTags.ts'

// a new product needs at least 1 in stock , an edit can set 0 when it sells out
export function productSchema(isEdit:boolean){
    return yup.object({
        title:textRule('Product name' , 2 , 120),
        category:yup.string().required('Category is required'),
        brand:optionalText('Brand' , 60),
        // optional , an empty box means no discount
        discount:optionalNumber('Discount (%)').min(0 , 'Discount (%) cannot be negative').max(90 , 'Discount (%) must be at most 90').test('decimals' , 'Discount (%) can have at most 2 decimals' , (value)=>hasDecimals(value , 2)),
        price:requiredNumber('Price (₹)').min(1 , 'Price (₹) must be at least 1').max(1000000 , 'Price (₹) must be at most 1000000').test('decimals' , 'Price (₹) must be in whole rupees' , (value)=>hasDecimals(value , 0)),
        stock:requiredNumber('Stock').integer('Stock must be a whole number').min(isEdit ? 0 : 1 , isEdit ? 'Stock cannot be negative' : 'Stock must be at least 1').max(100000 , 'Stock must be at most 100000'),
        description:textRule('Description' , 10 , 2000),
        rating:optionalNumber('Rating').min(0 , 'Rating cannot be negative').max(5 , 'Rating must be at most 5').test('decimals' , 'Rating can have at most 1 decimal' , (value)=>hasDecimals(value , 1)),
        weight:optionalNumber('Weight (kg)').min(0.001 , 'Weight (kg) must be at least 0.001').max(1000 , 'Weight (kg) must be at most 1000').test('decimals' , 'Weight (kg) can have at most 3 decimals' , (value)=>hasDecimals(value , 3)),
        tags:yup.string().test('count' , 'Tags can have at most 10 tags' , (value)=>splitTags(value).length <= 10).test('length' , 'Tags must be at most 30 characters each' , (value)=>splitTags(value).every((tag)=>tag.length <= 30)),
        width:sizeRule('Width'),
        height:sizeRule('Height'),
        depth:sizeRule('Depth'),
        returnPolicy:optionalText('Return policy' , 120),
        warrantyInformation:optionalText('Warranty' , 120),
        shippingInformation:optionalText('Shipping' , 120)
    })
}
