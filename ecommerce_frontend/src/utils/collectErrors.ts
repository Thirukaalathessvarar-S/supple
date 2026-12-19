import * as yup from 'yup'
import type {FieldErrors} from '../interfaces/types.ts'

// the first message per field , fits every <Form>Errors type
export function collectErrors(err:yup.ValidationError){
    const errors: FieldErrors = {};
    err.inner.forEach((error)=>{
        if(error.path && !errors[error.path]){
            errors[error.path] = error.message;
        }
    });
    return errors;
}
