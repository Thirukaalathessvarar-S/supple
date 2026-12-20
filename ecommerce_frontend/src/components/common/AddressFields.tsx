import {useState , useRef} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {fetchPincode} from '../../store/asyncThunk/pincodeThunk.ts'
import {indianStates} from '../../constants/indianStates.ts'
import {SearchSelect} from './SearchSelect.tsx'
import {Input} from './Input.tsx'
import type {AppDispatch , RootState} from '../../store/store.ts'
import type {AddressFieldsProps} from '../../interfaces/types.ts'

// the checkout form and the saved address dialog show the same fields , checked by validation/addressSchema.ts
export function AddressFields({defaults , errors , onFieldChange} : AddressFieldsProps){
    const dispatch = useDispatch<AppDispatch>();
    // a new address starts with the account name , a gift can change it
    const accountName = useSelector((state:RootState)=>state.auth.username);
    const [useCity , setCity] = useState<string>(defaults?.city ?? '');
    // the state box keeps its own value , so a new key is how a lookup puts the state in it
    const [useFill , setFill] = useState<{state:string , key:number}>({state:defaults?.state ?? '' , key:0});
    const [lookupError , setLookupError] = useState<string>('');
    const [isLooking , setLooking] = useState<boolean>(false);
    // each pin code gets a number , an answer that comes back for an older number is dropped
    const lookupId = useRef<number>(0);
    const lookupAbort = useRef<(()=>void) | null>(null);

    // the server is asked only when the box holds a full pin code , the same rule as the address check
    async function handlePincode(value:string){
        onFieldChange('pincode');
        lookupId.current += 1;
        const mine = lookupId.current;
        lookupAbort.current?.();
        lookupAbort.current = null;
        setLookupError('');
        if(!/^[1-9]\d{5}$/.test(value)){
            setLooking(false);
            return;
        }
        setLooking(true);
        const request = dispatch(fetchPincode(value));
        lookupAbort.current = request.abort;
        try{
            const found = await request.unwrap();
            if(lookupId.current!==mine){
                return;
            }
            setCity(found.district);
            setFill((prev)=>({state:found.state , key:prev.key + 1}));
            onFieldChange('city');
            onFieldChange('state');
        }
        catch(err){
            if(lookupId.current!==mine){
                return;
            }
            setLookupError(typeof err==='string' ? err : 'pin code could not be checked');
        }
        setLooking(false);
    }

    return(
        <>
            {/* the courier asks for this person , so a gift can go to someone else */}
            <div className="w-[100%] flex flex-wrap gap-[20px]">
                <div className="flex-1">
                    <Input label="Full name" name="name" icon="fa-user" maxLength={50} defaultValue={defaults?.name || accountName} placeholder="priya sharma" isRequired={true} error={errors.name} onChange={()=>onFieldChange('name')}></Input>
                </div>

                <div className="w-[40%] max-md:w-[100%]">
                    <Input label="Phone number" name="phone" prefix="+91" maxLength={10} inputMode="numeric" defaultValue={defaults?.phone} placeholder="8788812341" isRequired={true} error={errors.phone} onChange={()=>onFieldChange('phone')}></Input>
                </div>
            </div>

            <div className="w-[100%]">
                <Input label="Address" name="address" icon="fa-location-dot" isTextarea={true} maxLength={250} defaultValue={defaults?.address} placeholder="flat or house no , building , street , area" variant="min-h-[100px]" isRequired={true} error={errors.address} onChange={()=>onFieldChange('address')}></Input>
            </div>

            <div className="w-[100%]">
                <Input label="Landmark" name="landmark" icon="fa-signs-post" maxLength={100} defaultValue={defaults?.landmark} placeholder="near city mall" error={errors.landmark} onChange={()=>onFieldChange('landmark')}></Input>
            </div>

            {/* the pin code comes first , the city and the state fill in from it */}
            <div className="w-[100%] flex flex-wrap gap-[20px]">
                <div className="flex-1 min-w-[150px]">
                    <Input label="Pin code" name="pincode" icon="fa-map-pin" maxLength={6} inputMode="numeric" defaultValue={defaults?.pincode} placeholder="000000" isRequired={true} error={errors.pincode || lookupError} note={isLooking && <p className="text-muted-sm">Checking pin code</p>} onChange={(field)=>handlePincode(field.value)}></Input>
                </div>

                <div className="flex-1 min-w-[150px]">
                    <Input label="City / Town" name="city" icon="fa-city" maxLength={50} value={useCity} placeholder="delhi" isRequired={true} error={errors.city} onChange={(field)=>{setCity(field.value);onFieldChange('city')}}></Input>
                </div>

                <div className="flex-1 grow-[2] min-w-[200px]">
                    <label htmlFor="state" className="block eyebrow">State <span className="red-text">*</span></label>
                    <div className="mt-[8px]">
                        <SearchSelect key={useFill.key} options={indianStates} name="state" id="state" defaultValue={useFill.state} placeholder="search state" onChange={()=>onFieldChange('state')}></SearchSelect>
                    </div>
                    {errors.state && <p className="red-text">{errors.state}</p>}
                </div>
            </div>
        </>
    )
}
