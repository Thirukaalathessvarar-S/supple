import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {fetchSetting , saveSetting} from '../../store/asyncThunk/settingThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {settingSchema , codLimitSchema} from '../../validation/settingSchema.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'

export function AdminSettings(){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const {freeDeliveryFrom , codLimit , loading , error , saving:isSaving} = useSelector((state:RootState)=>state.setting);
    const [amountError , setAmountError] = useState<string>('');
    // the checked amount waits here for a yes in the confirm modal
    const [useAmount , setAmount] = useState<number | null>(null);
    const [codError , setCodError] = useState<string>('');
    const [useCodLimit , setCodLimit] = useState<number | null>(null);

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

    return(
        <>
            <AdminPageHeader crumb="Settings" title="Settings" subtitle="Shop wide settings that checkout follows"></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">{error}</p>}

            <section data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} id="admin-settings" className="card w-[50%] max-lg:w-[70%] max-md:w-[100%] overflow-hidden mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div className="card-head">
                    <div className="flex flex-col gap-[4px]">
                        <h3 className="panel-title">Free delivery</h3>
                        <p className="text-muted-sm">Orders of this amount or more get free delivery</p>
                    </div>
                </div>

                {loading && freeDeliveryFrom===null ?
                    <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                    : <form key={freeDeliveryFrom} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                        <Input label="Free delivery from (₹)" name="freeDeliveryFrom" type="number" min={0} step={0.01} defaultValue={freeDeliveryFrom ?? ''} isRequired={true} error={amountError} note={<p className="small-text muted-soft mt-[4px]">Counted after any promo discount . Use 0 to make delivery always free</p>} onChange={()=>setAmountError('')}></Input>
                        <div className="flex justify-end">
                            <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                }

                <div className="card-head card-head-split">
                    <div className="flex flex-col gap-[4px]">
                        <h3 className="panel-title">Cash on delivery</h3>
                        <p className="text-muted-sm">Bigger orders have to be paid online</p>
                    </div>
                </div>

                {loading && freeDeliveryFrom===null ?
                    <p className="text-muted-sm py-[20px] px-[24px]"><i className="fa-solid fa-spinner"></i> loading settings</p>
                    : <form key={codLimit} onSubmit={(event)=>{event.preventDefault();handleCodSubmit(event.currentTarget)}} noValidate className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                        <Input label="Cash on delivery up to (₹)" name="codLimit" type="number" min={0} step={1} defaultValue={codLimit} isRequired={true} error={codError} note={<p className="small-text muted-soft mt-[4px]">Orders with a bigger total can not pick cash on delivery . Use 0 for no limit</p>} onChange={()=>setCodError('')}></Input>
                        <div className="flex justify-end">
                            <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save'} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                }
            </section>

            {useCodLimit!==null && <ConfirmModal icon="fa-money-bill-wave" title="Save setting?" text={useCodLimit===0 ? 'Cash on delivery will be open to orders of any amount.' : `Cash on delivery will be open only to orders of ₹${useCodLimit.toLocaleString('en-in')} or less.`} label="Save" action={()=>dispatch(saveSetting({body:{codLimit:useCodLimit} , token:auth.accessToken ?? ''}))} onClose={()=>setCodLimit(null)}></ConfirmModal>}

            {useAmount!==null && <ConfirmModal icon="fa-truck-fast" title="Save setting?" text={`Orders of ₹${useAmount.toLocaleString('en-in')} or more will get free delivery.`} label="Save" action={()=>dispatch(saveSetting({body:{freeDeliveryFrom:useAmount} , token:auth.accessToken ?? ''}))} onClose={()=>setAmount(null)}></ConfirmModal>}
        </>
    )
}
