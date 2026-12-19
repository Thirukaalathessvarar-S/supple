import {Link} from 'react-router'
import type {EmptyStateProps} from '../../interfaces/types.ts'
import notFound from '../../assets/images/not-found.jpg'

export function EmptyState({alt , title , text , label , to} : EmptyStateProps){
    return(
        <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="w-[40%] max-lg:w-[60%] max-sm:w-[85%] mx-auto flex flex-col items-center gap-[20px] text-center card p-[30px] max-sm:p-[20px]">
            <img src={notFound} alt={alt} className="block w-[70%] max-w-full"></img>
            <div>
                <h2 className="mb-[8px]">{title}</h2>
                <p className="text-muted-sm">{text}</p>
            </div>
            <Link to={to} className="btn">{label}</Link>
        </div>
    )
}
