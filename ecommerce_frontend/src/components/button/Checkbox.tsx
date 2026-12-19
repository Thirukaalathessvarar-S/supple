import type {CheckboxProps} from '../../interfaces/types.ts'

// a tick box with its label , the whole label is clickable
export function Checkbox({label , checked , onChange} : CheckboxProps){
    return(
        <label className="inline-flex items-center gap-[8px] shrink-0 cursor-pointer overview-value regular-weight">
            <input type="checkbox" checked={checked} onChange={()=>onChange()} className="w-[16px] aspect-square cursor-pointer accent-(color:--ink)"></input>
            {label}
        </label>
    )
}
