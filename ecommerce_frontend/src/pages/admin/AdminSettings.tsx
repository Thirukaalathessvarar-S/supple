import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {fetchSetting , saveSetting} from '../../store/asyncThunk/settingThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {settingSchema , codLimitSchema , deliveryFeeSchema , contactSchema} from '../../validation/settingSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {ContactErrors , SettingBody} from '../../interfaces/types.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'

export function AdminSettings(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {freeDeliveryFrom , codLimit , deliveryFee , contactPhone , contactEmail , contactAddress , loading , error , saving:isSaving} = useSelector((state:RootState)=>state.setting);
    const [amountError , setAmountError] = useState<string>('');
    // the checked amount waits here for a yes in the confirm modal
    const [useAmount , setAmount] = useState<number | null>(null);
    const [codError , setCodError] = useState<string>('');
    const [useCodLimit , setCodLimit] = useState<number | null>(null);
    const [useContact , setContact] = useState<SettingBody | null>(null);
    const [feeError , setFeeError] = useState<string>('');
    const [useFee , setFee] = useState<number | null>(null);
    const [contactErrors , setContactErrors] = useState<ContactErrors>({});

    useEffect(()=>{
        dispatch(fetchSetting());
    },[])

    // one box , so the number is checked on its own
    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const amount = await settingSchema.validate(form.get('freeDeliveryFrom'));
            setAmountError('');
            setAmount(amount);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setAmountError(err.message);
                return;
            }
            throw err;
        }
    }

    // a box of its own , so its number is checked on its own too
    async function handleCodSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const limit = await codLimitSchema.validate(form.get('codLimit'));
            setCodError('');
            setCodLimit(limit);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setCodError(err.message);
                return;
            }
            throw err;
        }
    }

    // a box of its own , checked on its own
    async function handleFeeSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const fee = await deliveryFeeSchema.validate(form.get('deliveryFee'));
            setFeeError('');
            setFee(fee);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setFeeError(err.message);
                return;
            }
            throw err;
        }
    }

    // the three contact lines save together , an empty one is hidden in the footer
    async function handleContactSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values = await contactSchema.validate(data , {abortEarly:false});
            setContactErrors({});
            setContact({contactPhone:values.contactPhone ?? '' , contactEmail:values.contactEmail ?? '' , contactAddress:values.contactAddress ?? ''});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setContactErrors(collectErrors(err));
                return;
            }
            throw err;
        }
    }

    return(
        <>
            <AdminPageHeader crumb="Settings" title="Settings" subtitle="Shop wide settings that checkout follows"></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">{error}</p>}

            {/* the three short settings share a row , the contact card takes the next row whole , so no card is stretched past its content */}
            <section id="admin-settings" className="flex flex-wrap justify-between gap-y-[20px] mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="card w-[31%] max-md:w-[100%] overflow-hidden flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3 className="panel-title">Free delivery</h3>
                        </div>
                    </div>

                    {loading && freeDeliveryFrom===null ?
                        <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                        : <form key={freeDeliveryFrom} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex-1 flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                            <Input label="Free delivery from (₹)" name="freeDeliveryFrom" type="number" min={0} step={0.01} defaultValue={freeDeliveryFrom ?? ''} isRequired={true} error={amountError} note={<p className="small-text muted-soft mt-[4px]">Orders of this amount or more get free delivery , counted after any promo discount . Use 0 to make delivery always free</p>} onChange={()=>setAmountError('')}></Input>
                            <div className="mt-auto flex justify-end">
                                <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                            </div>
                        </form>
                    }
                </div>
                <div data-aos="zoom-in" data-aos-once={true} data-aos-duration={1300} className="card w-[31%] max-md:w-[100%] overflow-hidden flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3 className="panel-title">Cash on delivery</h3>
                        </div>
                    </div>

                    {loading && freeDeliveryFrom===null ?
                        <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                        : <form key={codLimit} onSubmit={(event)=>{event.preventDefault();handleCodSubmit(event.currentTarget)}} noValidate className="flex-1 flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                            <Input label="Cash order limit (₹)" name="codLimit" type="number" min={0} step={1} defaultValue={codLimit} isRequired={true} error={codError} note={<p className="small-text muted-soft mt-[4px]">Bigger orders can not pick cash on delivery , they pay online . Use 0 for no limit</p>} onChange={()=>setCodError('')}></Input>
                            <div className="mt-auto flex justify-end">
                                <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                            </div>
                        </form>
                    }
                </div>
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="card w-[31%] max-md:w-[100%] overflow-hidden flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3 className="panel-title">Delivery fee</h3>
                        </div>
                    </div>

                    {loading && freeDeliveryFrom===null ?
                        <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                        : <form key={deliveryFee} onSubmit={(event)=>{event.preventDefault();handleFeeSubmit(event.currentTarget)}} noValidate className="flex-1 flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                            <div className="flex flex-col gap-[4px]">
                                <div className="w-[100%]">
                                    <Input label="Delivery fee (₹)" name="deliveryFee" type="number" min={0} step={1} defaultValue={deliveryFee} isRequired={true} error={feeError} onChange={()=>setFeeError('')}></Input>
                                </div>
                                <p className="small-text muted-soft">What standard delivery costs below the free delivery amount , shoppers see it at checkout . Use 0 to make delivery always free</p>
                            </div>
                            <div className="mt-auto flex justify-end">
                                <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                            </div>
                        </form>
                    }
                </div>
                <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="card w-[100%] overflow-hidden flex flex-col">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3 className="panel-title">Store contact</h3>
                            <p className="text-muted-sm">Shown in the footer so shoppers can reach you</p>
                        </div>
                    </div>

                    {loading && freeDeliveryFrom===null ?
                        <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                        : <form key={`${contactPhone}${contactEmail}${contactAddress}`} onSubmit={(event)=>{event.preventDefault();handleContactSubmit(event.currentTarget)}} noValidate className="flex flex-wrap justify-between gap-[20px] p-[24px] max-sm:p-[16px]">
                            <div className="w-[31%] max-md:w-[100%]">
                                <Input label="Store phone" name="contactPhone" type="tel" inputMode="numeric" maxLength={10} defaultValue={contactPhone} placeholder="9876543210" error={contactErrors.contactPhone} onChange={()=>setContactErrors(prev=>({...prev , contactPhone:''}))}></Input>
                            </div>
                            <div className="w-[31%] max-md:w-[100%]">
                                <Input label="Store email" name="contactEmail" type="email" maxLength={80} defaultValue={contactEmail} placeholder="store@example.com" error={contactErrors.contactEmail} onChange={()=>setContactErrors(prev=>({...prev , contactEmail:''}))}></Input>
                            </div>
                            <div className="w-[31%] max-md:w-[100%]">
                                <Input label="Store address" name="contactAddress" maxLength={160} defaultValue={contactAddress} placeholder="Street , city , pincode" error={contactErrors.contactAddress} note={<p className="small-text muted-soft mt-[4px]">Leave a box empty to hide that line</p>} onChange={()=>setContactErrors(prev=>({...prev , contactAddress:''}))}></Input>
                            </div>
                            <div className="w-[100%] mt-auto flex justify-end">
                                <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                            </div>
                        </form>
                    }
                </div>
            </section>

            {useCodLimit!==null && <ConfirmModal icon="fa-money-bill-wave" title="Save setting?" text={useCodLimit===0 ? 'Cash on delivery will be open to orders of any amount.' : `Cash on delivery will be open only to orders of ₹${useCodLimit.toLocaleString('en-in')} or less.`} label="Save" action={()=>dispatch(saveSetting({body:{codLimit:useCodLimit} , token:auth.accessToken ?? ''}))} onClose={()=>setCodLimit(null)}></ConfirmModal>}

            {useFee!==null && <ConfirmModal icon="fa-truck" title="Save setting?" text={useFee===0 ? 'Standard delivery will be free for every order.' : `Standard delivery will cost ₹${useFee.toLocaleString('en-in')} below the free delivery amount.`} label="Save" action={()=>dispatch(saveSetting({body:{deliveryFee:useFee} , token:auth.accessToken ?? ''}))} onClose={()=>setFee(null)}></ConfirmModal>}

            {useContact!==null && <ConfirmModal icon="fa-address-book" title="Save contact details?" text="The footer will show these contact lines." label="Save" action={()=>dispatch(saveSetting({body:useContact , token:auth.accessToken ?? ''}))} onClose={()=>setContact(null)}></ConfirmModal>}

            {useAmount!==null && <ConfirmModal icon="fa-truck-fast" title="Save setting?" text={`Orders of ₹${useAmount.toLocaleString('en-in')} or more will get free delivery.`} label="Save" action={()=>dispatch(saveSetting({body:{freeDeliveryFrom:useAmount} , token:auth.accessToken ?? ''}))} onClose={()=>setAmount(null)}></ConfirmModal>}
        </>
    )
}
