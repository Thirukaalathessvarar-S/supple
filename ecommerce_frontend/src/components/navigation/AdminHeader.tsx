import {useSelector} from 'react-redux'
import {NotificationBell} from '../common/NotificationBell.tsx'
import useAdminNotificationStream from '../../hooks/UseAdminNotificationStream.ts'
import type {RootState} from '../../store/store.ts'

export function AdminHeader(){
    const auth = useSelector((state:RootState)=>state.adminAuth);
    useAdminNotificationStream(auth.accessToken ?? '');

    return(
        <>
            <header id="admin-header" className="sticky top-[0px] z-[3] flex justify-between items-center gap-[16px] py-[12px] px-[32px] max-sm:px-[16px] bg-[var(--surface)] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                <div className="min-w-0 flex flex-col">
                    <p className="text-muted-sm">Welcome back</p>
                    <p className="label truncate">{auth.username || 'Admin'}</p>
                </div>

                <NotificationBell></NotificationBell>
            </header>
        </>
    )
}
