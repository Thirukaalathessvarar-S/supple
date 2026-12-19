import type {RadioOptionProps} from '../../interfaces/types.ts'

export function RadioOption({ name, label, value, defaultChecked , variant }: RadioOptionProps){
    return(
        <label className={`${variant} flex items-center justify-center gap-[10px] px-[16px] py-[12px] rounded-[10px] bg-[var(--surface)] cursor-pointer border-[1px] border-solid border-[var(--line-strong)] font-bold text-[15px] text-[var(--ink)] has-[:checked]:bg-[var(--tint)] has-[:checked]:border-[var(--ink)]`}>
            <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
            <div className="h-[10px] w-[10px] shrink-0 rounded-full border-[1px] border-solid border-[var(--ink)] peer-checked:bg-[var(--ink)]"></div>
            <span>{label}</span>
        </label>
    )
}
