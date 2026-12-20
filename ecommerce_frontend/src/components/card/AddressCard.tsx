import {useState} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {makeDefaultAddress , removeAddress} from '../../store/asyncThunk/addressThunk.ts'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import type {AddressCardProps , AddressLabel , SavedAddress} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

function labelIcon(label:AddressLabel){
    if(label==='work'){
        return 'fa-briefcase';
    }
    if(label==='other'){
        return 'fa-location-dot';
    }
    return 'fa-house';
}

function AddressLines({address} : {address:SavedAddress}){
    return(
        <>
            <div className="flex flex-wrap items-center gap-[8px]">
                <span className="tag gap-[6px] capitalize"><i className={`fa-solid ${labelIcon(address.label)}`}></i>{address.label}</span>
                {address.isDefault && <span className="badge-discount">Default</span>}
            </div>

            <div className="flex flex-col gap-[4px] min-w-0">
                {address.name && <p className="label break-words">{address.name}</p>}
                <p className="label break-words">{address.address}</p>
                {address.landmark!=='' && <p className="text-muted-sm break-words">{address.landmark}</p>}
                <p className="text-muted-sm">{address.city}, {address.state} - {address.pincode}</p>
                <p className="text-muted-sm"><i className="fa-solid fa-phone"></i> +91 {address.phone}</p>
            </div>
        </>
    )
}

// one card for checkout and the account page , onSelect makes the body a click to pick it
export function AddressCard({address , isSelected , onSelect , onEdit} : AddressCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const isBusy = useSelector((state:RootState)=>state.address.savingId===address._id);
    const [isDelete , setDelete] = useState<boolean>(false);

    // the slice takes the new list from the answer , the thunk shows the toast
    function handleDefault(){
        dispatch(makeDefaultAddress({id:address._id , token:auth.accessToken ?? ''}));
    }

    function handleRemove(){
        dispatch(removeAddress({id:address._id , token:auth.accessToken ?? ''}));
    }

    return(
        <>
            <div className={isSelected ? 'address-card address-card-active' : 'address-card'}>
                {onSelect ?
                    <Button onClick={()=>onSelect(address._id)} title="Deliver to this address" variant="address-card-body address-card-pick">
                        <AddressLines address={address}></AddressLines>
                    </Button>
                    : <div className="address-card-body">
                        <AddressLines address={address}></AddressLines>
                    </div>
                }

                <div className="address-card-foot">
                    <Button onClick={()=>onEdit(address)} isDisabled={isBusy} label="Edit" variant="address-action"></Button>
                    <span className="muted-soft">|</span>
                    <Button onClick={()=>setDelete(true)} isDisabled={isBusy} label="Remove" variant="address-action"></Button>
                    {!address.isDefault &&
                        <>
                            <span className="muted-soft">|</span>
                            <Button onClick={handleDefault} isDisabled={isBusy} label="Set as Default" variant="address-action"></Button>
                        </>
                    }
                </div>
            </div>

            {isDelete && <ConfirmModal icon="fa-trash" title="Delete address?" text={`${address.address}, ${address.city} will be removed from your saved addresses.`} label="Delete" variant="btn-danger" action={handleRemove} onClose={()=>setDelete(false)}></ConfirmModal>}
        </>
    )
}
