import type {SelectProps} from '../../interfaces/types.ts'

// every dropdown in the app , the arrow and the open list come from .select in index.css
export function Select({name , id , title , options , defaultValue , value , isDisabled , className = '' , onChange} : SelectProps){
    return(
        <select name={name} id={id ?? name} title={title} defaultValue={defaultValue} value={value} disabled={isDisabled} onChange={(event)=>onChange?.(event.target.value)} className={`input select ${className}`}>
            {options.map((option)=>(
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    )
}
