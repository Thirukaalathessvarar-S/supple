import {useState} from 'react'
import {Input} from './Input.tsx'
import type {PasswordInputProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'

// a password field with its own show / hide button
export function PasswordInput({label , labelEnd , note , name , placeholder , autoComplete , isRequired , error , onChange} : PasswordInputProps){
    const [isShown , setShown] = useState<boolean>(false);

    return(
        <Input label={label} labelEnd={labelEnd} name={name} type={isShown ? 'text' : 'password'} placeholder={placeholder} autoComplete={autoComplete} isRequired={isRequired} error={error} note={note} onChange={onChange}>
            <Button onClick={()=>setShown(!isShown)} title={isShown ? 'Hide password' : 'Show password'} icon={`fa-solid ${isShown ? 'fa-eye-slash' : 'fa-eye'} fa-fw`} variant="password-toggle"></Button>
        </Input>
    )
}
