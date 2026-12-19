import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {saveAddress} from '../../store/asyncThunk/addressThunk.ts'
import {resetSaveStatus} from '../../store/slice/address/addressSlice.ts'
import {savedAddressSchema} from '../../validation/addressSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {AddressFields} from '../common/AddressFields.tsx'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {AddressModalProps , AddressErrors , AddressField , AddressLabel , SavedAddressBody} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

export function AddressModal({address , onClose} : AddressModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const [errors , setErrors] = useState<AddressErrors>({});
    const {saving:isSaving , saveStatus} = useSelector((state:RootState)=>state.address);

    useEffect(()=>{
        // showModal puts the dialog above the page , so no absolute or fixed classes are needed
        if(!dialogRef.current?.open){
            dialogRef.current?.showModal();
        }
    },[])

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetSaveStatus());
        return ()=>{
            dispatch(resetSaveStatus());
        };
    },[])

    // the thunk shows the toast , the modal only closes on a save
    useEffect(()=>{
        if(saveStatus==='saved'){
            onClose();
            dispatch(resetSaveStatus());
        }
    },[saveStatus])

    function clearError(field:AddressField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        try{
            const values = await savedAddressSchema.validate(data , {abortEarly:false});
            setErrors({});
            const body: SavedAddressBody = {
                label:(values.label ?? 'home') as AddressLabel,
                phone:values.phone,
                address:values.address,
                landmark:values.landmark ?? '',
                city:values.city,
                state:values.state,
                pincode:values.pincode
            };
            // the slice takes the new list from the answer
            dispatch(saveAddress({id:address?._id ?? '' , body , token:auth.accessToken ?? ''}));
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                setErrors(collectErrors(err));
            }
        }
    }

    return(
        <>
            <dialog ref={dialogRef} onCancel={onClose} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[600px] p-[0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
                <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px] min-w-0">
                            <h3>{address ? 'Edit Address' : 'Add Address'}</h3>
                            <p className="text-muted-sm">Where should we deliver your orders</p>
                        </div>
                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                    </div>

                    <div className="flex flex-wrap gap-[20px] p-[24px] max-sm:p-[16px]">
                        <div className="w-[100%]">
                            <label htmlFor="label" className="block eyebrow">Label</label>
                            <select onChange={()=>clearError('label')} name="label" id="label" defaultValue={address?.label ?? 'home'} className="input select mt-[8px]">
                                <option value="home">Home</option>
                                <option value="work">Work</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.label && <p className="red-text">{errors.label}</p>}
                        </div>

                        <AddressFields defaults={address} errors={errors} onFieldChange={clearError}></AddressFields>
                    </div>

                    <div className="flex flex-wrap justify-end gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-t-[1px] border-[var(--line)]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save address'} className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </dialog>
        </>
    )
}
