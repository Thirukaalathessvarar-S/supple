import type {ButtonProps} from '../../interfaces/types.ts'

// every button in the app , variant is its index.css look , className only adds layout
export function Button({label , icon , variant = 'btn' , className = '' , type = 'button' , form , title , isDisabled , tabIndex , aos , aosOffset , aosDuration , onClick , onMouseDown , onMouseMove , children} : ButtonProps){
    return(
        <button data-aos={aos} data-aos-once={aos ? true : undefined} data-aos-offset={aosOffset} data-aos-duration={aosDuration} type={type} form={form} onClick={onClick} onMouseDown={onMouseDown} onMouseMove={onMouseMove} disabled={isDisabled} title={title} tabIndex={tabIndex} className={`${variant} ${className}`}>{icon && <i className={icon}></i>}{label}{children}</button>
    )
}
