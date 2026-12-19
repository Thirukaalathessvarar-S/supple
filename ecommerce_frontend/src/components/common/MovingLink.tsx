import {Link} from 'react-router'
import type {MovingLinkProps} from '../../interfaces/types.ts'

export function MovingLink({to , label , bg = 'text-[var(--muted-soft)]' , color} : MovingLinkProps){
    return(
        <Link to={to} className="group relative flex w-[40%] max-md:w-full min-h-[50px] items-center cursor-pointer">
           

            <p className={`relative z-1 inline-flex items-center gap-[10px] text-[length:var(--moving-link-size)] leading-[calc(var(--moving-link-size)+4px)] font-extrabold whitespace-nowrap ${bg}`}>
                <span className={`flex items-center justify-center w-[30px] h-[30px] shrink-0 rounded-full border-solid border-[1px] -rotate-45 group-hover:rotate-0 transition-[rotate] duration-400 ease-in ${color}`}>
                    <i className="fa-solid fa-arrow-right"></i>
                </span>
                <span className="underline decoration-transparent underline-offset-8 group-hover:decoration-current transition-[text-decoration-color] duration-300">{label}</span>
            </p>
        </Link>
    )
}
