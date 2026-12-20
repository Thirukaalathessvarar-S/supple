import {Link , useLocation} from 'react-router'
import notFound from '../assets/images/not-found.jpg'
import usePageTitle from '../hooks/UsePageTitle.ts'

// any url without a route lands here , inside the shop layout
export function NotFound(){
    usePageTitle('Page not found');
    const {pathname} = useLocation();

    return(
        <>
            <section id="not-found" className="pt-[30px] pb-[120px] max-lg:pt-[25px] max-lg:pb-[90px] max-sm:pb-[60px]">
                <div className="container flex flex-col">
                    <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="w-[40%] max-lg:w-[60%] max-sm:w-[85%] mx-auto flex flex-col items-center gap-[20px] text-center card p-[30px] max-sm:p-[20px]">
                        <img src={notFound} alt="Page not found" className="block w-[70%] max-w-full"></img>
                        <div>
                            <p className="eyebrow text-[color:var(--muted)] mb-[4px]">Error 404</p>
                            <h2 className="mb-[8px]">Page not found</h2>
                            <p className="text-muted-sm break-all">There is no page at {pathname}</p>
                        </div>
                        <Link to="/" className="btn">Back to Home</Link>
                    </div>
                </div>
            </section>
        </>
    )
}
