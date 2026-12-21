import {Fragment} from 'react'
import {Link} from 'react-router'
import type {BreadcrumbProps} from '../../interfaces/types.ts'

// home comes first , the last crumb is the page you are on
export function Breadcrumb({crumbs , variant = '' , isPlain} : BreadcrumbProps){
    return(
        <>
        <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className={`${variant} container flex flex-wrap justify-start items-center py-[10px] max-md:py-[8px] max-sm:py-[6px] gap-x-[10px] max-md:gap-x-[8px] max-sm:gap-x-[6px] gap-y-[4px]`}>
            <Link to='/' className={isPlain ? 'crumb-plain' : 'crumb'}>Home</Link>
            {crumbs.map((crumb , index)=>(
                <Fragment key={index}>
                    <p className={isPlain ? 'crumb-plain-separator' : 'crumb-separator'}>/</p>
                    <Link to={crumb.to} className={isPlain ? (index===crumbs.length - 1 ? 'crumb-plain-current truncate' : 'crumb-plain') : (index===crumbs.length - 1 ? 'crumb-current truncate' : 'crumb capitalize')}>{crumb.label}</Link>
                </Fragment>
            ))}
        </div>
        </>
    )
}
