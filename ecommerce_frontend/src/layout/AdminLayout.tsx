import {Outlet} from 'react-router'
import {AdminSidebar} from '../components/navigation/AdminSidebar.tsx'
import {AdminHeader} from '../components/navigation/AdminHeader.tsx'

export function AdminLayout(){
    return(
        <>
            <div className="flex max-lg:flex-col min-h-screen">
                <AdminSidebar></AdminSidebar>

                <div className="flex-1 min-w-0 flex flex-col">
                    <AdminHeader></AdminHeader>

                    {/* aos slides blocks in from the side , main clips them so they never pass over the sidebar */}
                    <main className="flex-1 min-w-0 overflow-x-clip flex flex-col px-[32px] max-sm:px-[16px] pt-[30px] bg-[var(--bg-soft)]">
                        <Outlet></Outlet>
                    </main>
                </div>
            </div>
        </>
    )
}
