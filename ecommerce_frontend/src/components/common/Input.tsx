import type {InputProps} from '../../interfaces/types.ts'

// label + star + field + error , every typed field is one of these , a search box just has no label
export function Input({label , labelEnd , name , id , type = 'text' , placeholder , defaultValue , value , inputMode , autoComplete , maxLength , min , max , step , rows = 4 , accept , isMultiple , isDisabled , isRequired , isTextarea , icon , prefix , variant = '' , labelVariant = 'eyebrow' , error , errorVariant = '' , note , onChange , onKeyDown , onFocus , children} : InputProps){
    const fieldId = id ?? name;

    return(
        <div>
            {label && <div className="flex justify-between items-center gap-[12px]">
                <label htmlFor={fieldId} className={`block ${labelVariant}`}>{label}{isRequired && <> <span className="red-text">*</span></>}</label>
                {labelEnd}
            </div>}
            <div className={`relative ${label ? 'mt-[8px]' : ''}`}>
                {icon && <i className={`fa-solid ${icon} absolute left-[14px] ${isTextarea ? 'top-[14px]' : 'top-1/2 -translate-y-1/2'} text-[var(--muted-soft)]`}></i>}
                {prefix && <span className="input-prefix">{prefix}</span>}
                {isTextarea ?
                    <textarea id={fieldId} name={name} rows={rows} maxLength={maxLength} placeholder={placeholder} defaultValue={defaultValue} value={value} onChange={(event)=>onChange?.(event.target)} onKeyDown={onKeyDown} onFocus={onFocus} className={`input resize-none ${icon ? 'input-icon' : ''} ${variant}`}></textarea>
                    : <input type={type} id={fieldId} name={name} placeholder={placeholder} defaultValue={defaultValue} value={value} inputMode={inputMode} autoComplete={autoComplete} maxLength={maxLength} min={min} max={max} step={step} accept={accept} multiple={isMultiple} disabled={isDisabled} onChange={(event)=>onChange?.(event.target)} onKeyDown={onKeyDown} onFocus={onFocus} className={`input ${children ? 'input-password' : ''} ${icon ? 'input-icon' : ''} ${prefix ? 'input-prefixed' : ''} ${variant}`}></input>
                }
                {children}
            </div>
            {error && <p className={`red-text ${errorVariant}`}>{error}</p>}
            {note}
        </div>
    )
}
