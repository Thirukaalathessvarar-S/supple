import {Link} from 'react-router'
import type {AdminPageHeaderProps} from '../../interfaces/types.ts'

export function AdminPageHeader({title , subtitle , crumb , action} : AdminPageHeaderProps){
    return(
        <>
        <div className="mb-[40px] max-lg:mb-[24px] flex flex-wrap justify-between items-end gap-[16px]">
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="flex flex-col gap-[4px]">
                {crumb && <p className="text-muted-sm"><Link to='/admin/dashboard' className="green-text">Dashboard</Link> / {crumb}</p>}
                <p className="serif-title">{title}</p>
                <p className="text-muted-sm">{subtitle}</p>
            </div>
            {action}
        </div>
        </>
    )
}
