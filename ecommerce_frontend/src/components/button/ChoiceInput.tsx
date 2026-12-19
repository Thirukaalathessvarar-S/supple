import type {ChoiceInputProps} from '../../interfaces/types.ts'

// the bare radio / checkbox , its look comes from the label around it
export function ChoiceInput({type , name , value , checked , defaultChecked , isDisabled , className , onChange} : ChoiceInputProps){
    return(
        <input type={type} name={name} value={value} checked={checked} defaultChecked={defaultChecked} disabled={isDisabled} onChange={()=>onChange?.()} className={className}></input>
    )
}
