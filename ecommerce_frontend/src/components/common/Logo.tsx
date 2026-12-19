import {Link} from 'react-router'
import type {LogoProps} from '../../interfaces/types.ts'

export function Logo({variant = '' , color = '' , isAdmin} : LogoProps){
    return(
        <>
        <Link data-aos="fade-right" data-aos-once={true} to="/" className={`${variant} flex gap-[10px] items-center transition-opacity hover:opacity-70`}>
            <i className={`fa-brands fa-supple ${color}`}></i>

            <p className={isAdmin ? 'badge-warning' : 'hidden'}>Admin</p>
        </Link>
        </>
    )
}
