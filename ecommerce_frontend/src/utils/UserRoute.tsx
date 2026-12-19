import {useEffect} from 'react'
import {Navigate , Outlet , useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import toast from 'react-hot-toast'
import type {RootState} from '../store/store.ts'
import {LOGIN_REQUIRED_MESSAGE} from '../constants/messages.ts'

// cart , orders and checkout need a signed in user , login sends them back to the page they asked for
export function UserRoute(){
    const auth = useSelector((state:RootState)=>state.auth);
    const {pathname , search} = useLocation();

    useEffect(()=>{
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE , {id:'user-route'});      // the id keeps it to one toast
        }
    } , [auth.accessToken])

    if(!auth.accessToken){
        return <Navigate to='/login' replace state={{from:pathname + search}}></Navigate>
    }

    return(
        <>
            <Outlet></Outlet>
        </>
    )
}
