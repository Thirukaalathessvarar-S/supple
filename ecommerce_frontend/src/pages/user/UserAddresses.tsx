import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import type {SavedAddress} from '../../interfaces/types.ts'
import {AddressCard} from '../../components/card/AddressCard.tsx'
import {AddressCardSkeleton} from '../../components/card/AddressCardSkeleton.tsx'
import {AddAddressCard} from '../../components/card/AddAddressCard.tsx'
import {AddressModal} from '../../components/modal/AddressModal.tsx'

// the backend refuses a 6th address
const maxAddresses = 5;

export function UserAddresses(){
    const saved = useSelector((state:RootState)=>state.address);
    const [isOpen , setOpen] = useState<boolean>(false);
    const [useEdit , setEdit] = useState<SavedAddress | null>(null);
    const isFull = saved.items.length >= maxAddresses;

    function handleAdd(){
        setEdit(null);
        setOpen(true);
    }

    function handleEdit(address:SavedAddress){
        setEdit(address);
        setOpen(true);
    }

    return(
        <>
            <div id="saved-address" className="card overflow-hidden">
                <div className="card-head flex-wrap">
                    <div>
                        <h3 className="panel-title">Saved Addresses</h3>
                        <p className="row-meta mt-[2px]">{saved.items.length} of {maxAddresses} saved</p>
                    </div>
                </div>

                {saved.loading && saved.items.length===0 ?
                    <div className="flex flex-wrap gap-[16px] p-[24px] max-sm:p-[16px]">
                        {Array.from({length:2}).map((_ , i)=>(<div key={i} className="w-[48%] max-sm:w-[100%] flex"><AddressCardSkeleton></AddressCardSkeleton></div>))}
                    </div> :

                    <div className="flex flex-wrap gap-[16px] p-[24px] max-sm:p-[16px]">
                        <div className="w-[48%] max-sm:w-[100%] flex">
                            <AddAddressCard isDisabled={isFull} onClick={handleAdd}></AddAddressCard>
                        </div>
                        {saved.items.map((address)=>(
                            <div key={address._id} className="w-[48%] max-sm:w-[100%] flex">
                                <AddressCard address={address} onEdit={handleEdit}></AddressCard>
                            </div>
                        ))}
                    </div>
                }
            </div>

            {isOpen && <AddressModal address={useEdit} onClose={()=>setOpen(false)}></AddressModal>}
        </>
    )
}
