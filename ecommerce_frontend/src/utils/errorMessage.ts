import type {ApiError} from '../interfaces/types.ts'

// the backend's own message , or the fallback when there is none (no network , server down)
// a rejected thunk already carries its message as a string , unwrap throws that string
export function errorMessage(err:unknown , fallback:string){
    if(typeof err==='string'){
        return err;
    }
    const message = (err as ApiError).response?.data?.message;
    if(Array.isArray(message)){
        return message[0] ?? fallback;
    }
    return message ?? fallback;
}
