import type {UserSidebarProps} from '../../interfaces/types.ts'
import {accountTabs} from '../../constants/accountTabs.ts'
import {Button} from '../../components/common/Button.tsx'
import useScrollEnd from '../../hooks/UseScrollEnd.ts'

export function UserSidebar({active , onSelect , onLogout} : UserSidebarProps){
    const {scrollRef , isAtEnd , checkEnd} = useScrollEnd();

    return(
        <div ref={scrollRef} onScroll={checkEnd} data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className={isAtEnd ? 'card account-menu account-menu-end' : 'card account-menu'}>
            {accountTabs.map((item)=>(
                <Button key={item.tab} onClick={()=>onSelect(item.tab)} variant={item.tab===active ? 'account-tab account-tab-active' : 'account-tab'}><i className={`fa-solid fa-fw ${item.icon}`}></i>{item.label}</Button>
            ))}
            <Button onClick={onLogout} variant="account-tab account-tab-danger account-tab-logout"><i className="fa-solid fa-fw fa-right-from-bracket"></i>Logout</Button>
        </div>
    )
}
