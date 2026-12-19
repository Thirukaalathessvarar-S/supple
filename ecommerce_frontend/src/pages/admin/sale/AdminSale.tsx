import {useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchSale} from '../../../store/asyncThunk/saleThunk.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import {AdminPageHeader} from '../../../components/admin/AdminPageHeader.tsx'
import {SaleForm} from './SaleForm.tsx'

export function AdminSale(){
    const dispatch = useDispatch<AppDispatch>();
    const {sale , loading , error} = useSelector((state:RootState)=>state.sale);

    useEffect(()=>{
        dispatch(fetchSale());
    },[])

    return(
        <>
            <AdminPageHeader crumb="Sale" title="Sale section" subtitle="The sale section on the home page. It shows once it is saved."></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">{error}</p>}

            {loading && !sale ?
                <p className="text-muted-sm mb-[120px]"><i className="fa-solid fa-spinner"></i> loading the sale section</p>
                : <SaleForm key={sale?.updatedAt ?? 'new'} sale={sale}></SaleForm>
            }
        </>
    )
}
