import * as yup from 'yup'
import {emailPattern , phonePattern} from '../constants/patterns.ts'

// every rule takes the field's label , so each message starts with it

// an empty number box means not set , not NaN
export function blankToUndefined(value:number , original:unknown){
    return original==='' || original===null ? undefined : value;
}

// 18.99 * 100 is 1898.9999 , so a small gap still counts : money has 2 decimals , rating 1 , weight 3
export function hasDecimals(value:number | undefined , places:number){
    if(value===undefined){
        return true;
    }
    const scaled = value * 10 ** places;
    return Math.abs(scaled - Math.round(scaled)) < 0.000001;
}

export function textRule(label:string , min:number , max:number){
    return yup.string().trim().required(`${label} is required`).min(min , `${label} must be at least ${min} characters`).max(max , `${label} must be at most ${max} characters`);
}

export function optionalText(label:string , max:number){
    return yup.string().trim().max(max , `${label} must be at most ${max} characters`);
}

export function emailRule(label:string){
    return yup.string().trim().required(`${label} is required`).max(254 , `${label} must be at most 254 characters`).matches(emailPattern , `${label} is not valid`);
}

// logging in only checks the length , older passwords may not have a letter
export function passwordRule(label:string){
    return yup.string().required(`${label} is required`).min(8 , `${label} must be at least 8 characters`);
}

// a password being created : 8 to 100 characters with a letter and a number
export function newPasswordRule(label:string){
    return yup.string().required(`${label} is required`).min(8 , `${label} must be at least 8 characters`).max(100 , `${label} must be at most 100 characters`).matches(/[a-zA-Z]/ , `${label} must contain a letter`).matches(/\d/ , `${label} must contain a number`);
}

export function phoneRule(label:string){
    return yup.string().required(`${label} is required`).matches(phonePattern , `${label} must be a valid 10 digit number`);
}

export function pincodeRule(label:string){
    return yup.string().required(`${label} is required`).matches(/^\d+$/ , `${label} must contain only digits`).length(6 , `${label} must be 6 digits`).matches(/^[1-9]/ , `${label} cannot start with 0`);
}

// a box that must hold a number , empty counts as missing
export function requiredNumber(label:string){
    return yup.number().typeError(`${label} is required`);
}

export function optionalNumber(label:string){
    return yup.number().transform(blankToUndefined).typeError(`${label} must be a number`);
}

// a size is a number with its unit , e.g. 71.6mm , 6cm , 1.2m
export function sizeRule(label:string){
    return yup.string().trim().max(12 , `${label} must be at most 12 characters`).matches(/^\d+(\.\d+)?(mm|cm|m)$/ , {message:`${label} must be a number with mm , cm or m , e.g. 71.6mm` , excludeEmptyString:true});
}
