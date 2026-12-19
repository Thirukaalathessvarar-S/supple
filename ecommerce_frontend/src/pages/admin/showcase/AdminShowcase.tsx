import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchShowcase} from '../../../store/asyncThunk/showcaseThunk.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import {AdminPageHeader} from '../../../components/admin/AdminPageHeader.tsx'
import {ShowcaseForm} from './ShowcaseForm.tsx'

export function AdminShowcase(){
    const dispatch = useDispatch<AppDispatch>();
    const {showcase , loading , error} = useSelector((state:RootState)=>state.showcase);

    useEffect(()=>{
        dispatch(fetchShowcase());
    },[])

    return(
        <>
            <AdminPageHeader crumb="Showcase" title="Showcase" subtitle="The four product tiles on the home page. They show once they are saved."></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">{error}</p>}

            {loading && !showcase ?
                <p className="text-muted-sm mb-[120px]"><i className="fa-solid fa-spinner"></i> loading the showcase</p>
                : <ShowcaseForm key={showcase?.updatedAt ?? 'new'} showcase={showcase}></ShowcaseForm>
            }
        </>
    )
}
