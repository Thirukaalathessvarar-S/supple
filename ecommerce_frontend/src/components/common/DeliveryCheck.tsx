import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {fetchDeliveryEstimate} from '../../store/asyncThunk/deliveryEstimateThunk.ts'
import {fetchAddresses} from '../../store/asyncThunk/addressThunk.ts'
import {pincodeCheckSchema} from '../../validation/pincodeCheckSchema.ts'
import {estimateRange} from '../../utils/deliveryDate.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {Input} from './Input.tsx'
import {Button} from './Button.tsx'

// asks the server when an order to a pin code would arrive , a shopper with a saved address gets it without typing
export function DeliveryCheck(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const saved = useSelector((state:RootState)=>state.address.items);
    const {estimate , loading , error} = useSelector((state:RootState)=>state.deliveryEstimate);
    const [pincode , setPincode] = useState<string>('');
    const [checked , setChecked] = useState<string>('');
    const [pincodeError , setPincodeError] = useState<string>('');

    // the default address , else the first one , like the checkout does
    const defaultAddress = saved.find((item)=>item.isDefault) ?? saved[0];
    const defaultPincode = defaultAddress?.pincode ?? '';
    const isUsingSaved = defaultPincode!=='';
    // another page may have asked for a different pin code , the answer shows only for the one in use here
    const shownPincode = isUsingSaved ? defaultPincode : checked;
    const isShown = shownPincode!=='' && estimate?.pincode===shownPincode;

    useEffect(()=>{
        if(auth.accessToken && saved.length===0){
            dispatch(fetchAddresses(auth.accessToken));
        }
    },[auth.accessToken])

    useEffect(()=>{
        if(defaultPincode!==''){
            dispatch(fetchDeliveryEstimate(defaultPincode));
        }
    },[defaultPincode])

    async function handleCheck(){
        try{
            const valid = await pincodeCheckSchema.validate(pincode);
            setPincodeError('');
            setChecked(valid);
            dispatch(fetchDeliveryEstimate(valid));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setPincodeError(err.message);
                return;
            }
            throw err;
        }
    }

    return(
        <div className="flex flex-col gap-[8px]">
            {isUsingSaved ?
                <p className="overview-value">{isShown && estimate ? <>Delivery by <span className="secondary-color">{estimateRange(estimate)}</span> <span className="text-muted-sm">to {defaultAddress?.city} {defaultPincode}</span></> : loading ? 'Checking delivery date' : error}</p>
                : <>
                    <div className="flex items-start gap-[12px]">
                        <div className="w-[40%] max-lg:w-[65%] max-sm:w-[60%]">
                            <Input name="pincode" placeholder="Enter your pin code" inputMode="numeric" maxLength={6} value={pincode} error={pincodeError} onChange={(field)=>{setPincode(field.value);setPincodeError('')}} onKeyDown={(event)=>{if(event.key==='Enter'){handleCheck()}}}></Input>
                        </div>
                        <Button onClick={handleCheck} isDisabled={loading} label="Check" variant="btn-outline btn-outline-md" className="disabled:opacity-40"></Button>
                    </div>
                    {isShown && !loading && estimate && <p className="overview-value">Delivery by <span className="secondary-color">{estimateRange(estimate)}</span></p>}
                    {checked!=='' && !loading && error!=='' && <p className="red-text">{error}</p>}
                </>
            }
        </div>
    )
}
