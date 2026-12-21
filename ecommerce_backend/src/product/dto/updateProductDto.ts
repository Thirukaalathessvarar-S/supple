import * as yup from 'yup'
import { hasDecimals, dimensionPattern } from '../../common/schema/fieldRules.js'
import { defaultReturnPolicy, defaultWarranty, defaultShipping, policyText } from '../../common/schema/productDefaults.js'
export class updateProductDto {
    category?:string ;
    tags?:string[];
    title?:string;
    price?:number;
    discount?:number;
    description?:string;
    stock?:number;
    rating?:number;
    weight?:number;
    brand?:string;
    dimensions?:{width:string, height:string , depth:string};
    returnPolicy?:string;
    images?:string[];
    warrantyInformation?:string;
    shippingInformation?:string;
}

const httpsUrl = yup.string().url().matches(/^https:\/\//, 'images must be https links');
const dimension = yup.string().trim().max(12).matches(dimensionPattern, 'dimensions must be a number with mm, cm or m , e.g. 71.6mm');

// every field is optional here , but a field that is sent follows the same rule as on create
export const updateProductSchema = yup.object({
    category:yup.string().trim().matches(/^[0-9a-fA-F]{24}$/, 'category must be a valid category id'),
    tags:yup.array(yup.string().trim().required().max(30)).max(10),
    title:yup.string().trim().min(2).max(120),
    price:yup.number().min(1).max(1000000).test('decimals', 'price must be in whole rupees', (value) => hasDecimals(value, 0)),
    discount:yup.number().min(0).max(90).test('decimals', 'discount can have at most 2 decimals', (value) => hasDecimals(value, 2)),
    description:yup.string().trim().min(10).max(2000),
    // a listed product can sell out , so 0 is allowed on edit
    stock:yup.number().integer().min(0).max(100000),
    rating:yup.number().min(0).max(5).test('decimals', 'rating can have at most 1 decimal', (value) => hasDecimals(value, 1)),
    weight:yup.number().min(0.001).max(1000).test('decimals', 'weight can have at most 3 decimals', (value) => hasDecimals(value, 3)),
    brand:yup.string().trim().max(60),
    dimensions:yup.object({
        width:dimension,
        height:dimension,
        depth:dimension
    }).default(undefined),
    // a field that is not sent stays as it is , one sent empty gets the store default
    returnPolicy:policyText(defaultReturnPolicy),
    images:yup.array(httpsUrl.required()).min(1).max(10),
    warrantyInformation:policyText(defaultWarranty),
    shippingInformation:policyText(defaultShipping)
}).noUnknown()
