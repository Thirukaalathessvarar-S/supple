import {Navigate , Outlet , useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'

// cart , orders and checkout need a signed in user , login sends them back to the page they asked for
// no toast : the login page itself says what signing in opens , and a toast there covers the header links
export function UserRoute(){
    const auth = useSelector((state:RootState)=>state.auth);
    const {pathname , search} = useLocation();

    if(!auth.accessToken){
        return <Navigate to='/login' replace state={{from:pathname + search}}></Navigate>
    }

    return(
        <>
            <Outlet></Outlet>
        </>
    )
}
