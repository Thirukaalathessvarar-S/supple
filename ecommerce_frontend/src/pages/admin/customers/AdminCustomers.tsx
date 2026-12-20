import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {fetchCustomers} from '../../../store/asyncThunk/customerThunk.ts'
import {AdminPageHeader} from '../../../components/admin/AdminPageHeader.tsx'
import {Input} from '../../../components/common/Input.tsx'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import {CustomerRow} from './CustomerRow.tsx'

// every shopper , their orders and what they spent , so a support call starts with the facts
export function AdminCustomers(){
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {items , loading , error} = useSelector((state:RootState)=>state.customer);
    const [useSearch , setSearch] = useState<string>('');
    const [useOpen , setOpen] = useState<string>('');

    useEffect(()=>{
        dispatch(fetchCustomers(auth.accessToken ?? ''));
    },[])

    // a name or an email , in any case
    const term = useSearch.trim().toLowerCase();
    const shown = term==='' ? items : items.filter((customer)=>customer.name.toLowerCase().includes(term) || customer.email.toLowerCase().includes(term));

    return(
        <>
            <AdminPageHeader crumb="Customers" title="Customers" subtitle="Every shopper with their orders , newest sign ups first"></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">customers could not load , try again later</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-customers" className="card overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="card-head">
                    <h3 className="panel-title">All customers</h3>
                    <span className="tag">{items.length} total</span>
                </div>

                <div className="py-[16px] px-[24px] max-sm:px-[16px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                    <div className="w-[40%] max-md:w-[60%] max-sm:w-[100%]">
                        <Input label="Find a customer" name="customerSearch" type="search" value={useSearch} placeholder="Name or email" onChange={(input)=>setSearch(input.value)}></Input>
                    </div>
                </div>

                <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                    <span className="flex-1">Customer</span>
                    <span className="w-[14%] max-md:hidden">Orders</span>
                    <span className="w-[16%] max-md:hidden">Spent</span>
                    <span className="w-[18%] max-sm:hidden">Last order</span>
                    <span className="w-[12%] max-sm:w-[20%] text-right">Details</span>
                </div>

                {loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading customers</p>}
                {!loading && shown.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">{term==='' ? 'No customers yet' : 'No customer matches this search'}</p>}

                {shown.map((customer)=>(
                    <CustomerRow key={customer._id} customer={customer} isOpen={useOpen===customer._id} onToggle={()=>setOpen(prev=>prev===customer._id ? '' : customer._id)}></CustomerRow>
                ))}
            </section>
        </>
    )
}
