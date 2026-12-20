import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import {useNavigate} from 'react-router'
import {toast} from 'react-hot-toast'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {fetchAddresses} from '../../store/asyncThunk/addressThunk.ts'
import type {SavedAddress , AddressDefaults , AddressStepProps} from '../../interfaces/types.ts'
import {AddressCard} from '../../components/card/AddressCard.tsx'
import {AddressCardSkeleton} from '../../components/card/AddressCardSkeleton.tsx'
import {AddAddressCard} from '../../components/card/AddAddressCard.tsx'
import {AddressModal} from '../../components/modal/AddressModal.tsx'
import {CheckoutSummary} from '../../components/card/CheckoutSummary.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LOGIN_REQUIRED_MESSAGE} from '../../constants/messages.ts'
import {checkoutTotal} from '../../utils/checkoutTotal.ts'
import {CheckoutBar} from './CheckoutBar.tsx'

// the same place , so going back to step 1 selects the saved address picked before
function sameAddress(saved:SavedAddress , address:AddressDefaults){
    return (saved.name ?? '')===(address.name ?? '') && saved.phone===address.phone && saved.address===address.address && saved.landmark===(address.landmark ?? '') && saved.city===address.city && saved.state===address.state && saved.pincode===address.pincode;
}

// the backend refuses a 6th address
const maxAddresses = 5;

export function AddressStep({setPage , address , setAddress , delivery , orderItems} : AddressStepProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const saved = useSelector((state:RootState)=>state.address);
    const usePromo = useSelector((state:RootState)=>state.order.promo);
    const freeFrom = useSelector((state:RootState)=>state.setting.freeDeliveryFrom);
    const standardFee = useSelector((state:RootState)=>state.setting.deliveryFee);
    const total = orderItems===null ? null : checkoutTotal(orderItems , delivery , usePromo?.discount ?? 0 , freeFrom , standardFee).total;
    const navigate = useNavigate();
    const [useSaved , setSaved] = useState<string>('');      // the picked saved address id
    const [isOpen , setOpen] = useState<boolean>(false);
    const [useEdit , setEdit] = useState<SavedAddress | null>(null);      // null = the modal adds a new address
    const isLoadingSaved = saved.loading && saved.items.length===0;
    // until the user picks : the saved address used before going back , else the default one
    const usedBefore = address ? saved.items.find((item)=>sameAddress(item , address)) : undefined;
    const defaultAddress = saved.items.find((item)=>item.isDefault) ?? saved.items[0];
    const pickedId = useSaved!=='' ? useSaved : (usedBefore ?? defaultAddress)?._id ?? '';
    const picked = saved.items.find((item)=>item._id===pickedId);

    useEffect(()=>{
        const request = dispatch(fetchAddresses(auth.accessToken ?? ''));
        return ()=>{
            request.abort();      // skip a stale response
        };
    },[])

    function handleAdd(){
        setEdit(null);
        setOpen(true);
    }

    function handleEdit(item:SavedAddress){
        setEdit(item);
        setOpen(true);
    }

    function handleNext(){
        if(!auth.accessToken){
            toast(LOGIN_REQUIRED_MESSAGE);
            navigate('/login');
            return;
        }
        if(!picked){
            toast.error('add an address to continue');
            return;
        }
        setAddress({name:picked.name ?? '' , phone:picked.phone , address:picked.address , landmark:picked.landmark , city:picked.city , state:picked.state , pincode:picked.pincode});
        setPage('shipping');
    }

    return(
        <>

        <div data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="container relative flex items-start gap-[30px] max-lg:flex-col">
            <div className="w-[60%] max-lg:w-[100%] min-w-0">
            <h2 className="serif-title mb-[32px] max-lg:mb-[16px]">Address</h2>

            <div className="flex flex-wrap gap-[20px]">
                {/* two cards per row , the saved ones first with the default picked , add address opens the modal */}
                {isLoadingSaved ?
                    <div className="w-[100%] flex flex-wrap gap-[12px]">
                        {Array.from({length:2}).map((_ , i)=>(<div key={i} className="w-[48%] max-sm:w-[100%] flex"><AddressCardSkeleton></AddressCardSkeleton></div>))}
                    </div>
                    : <div className="w-[100%] flex flex-wrap gap-[12px]">
                        <p className="w-[100%] text-muted-sm">Choose where this order goes</p>
                        {saved.items.map((item)=>(
                            <div key={item._id} className="w-[48%] max-sm:w-[100%] flex">
                                <AddressCard address={item} isSelected={item._id===pickedId} onSelect={(id)=>setSaved(id)} onEdit={handleEdit}></AddressCard>
                            </div>
                        ))}
                        <div className="w-[48%] max-sm:w-[100%] flex">
                            <AddAddressCard isDisabled={saved.items.length >= maxAddresses} onClick={handleAdd}></AddAddressCard>
                        </div>
                    </div>
                }

                <CheckoutBar total={total}>
                    <Button onClick={()=>navigate('/cart')} label="Back" variant="btn-outline"></Button>
                    <Button onClick={handleNext} isDisabled={isLoadingSaved} label="Next" className="disabled:opacity-40"></Button>
                </CheckoutBar>
            </div>
            </div>

            <CheckoutSummary orderItems={orderItems} delivery={delivery}></CheckoutSummary>
        </div>

        {isOpen && <AddressModal address={useEdit} onClose={()=>setOpen(false)}></AddressModal>}
        </>
    )
}
