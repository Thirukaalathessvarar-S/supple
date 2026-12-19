import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {savePromo} from '../../../store/asyncThunk/promoThunk.ts'
import {resetSaveStatus , clearCodeError} from '../../../store/slice/promo/promoSlice.ts'
import {promoSchema} from '../../../validation/promoSchema.ts'
import {collectErrors} from '../../../utils/collectErrors.ts'
import {Input} from '../../../components/common/Input.tsx'
import {DateInput} from '../../../components/common/DateInput.tsx'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {PromoBody , PromoErrors , PromoField , PromoType , PromoFormProps} from '../../../interfaces/types.ts'
import {Button} from '../../../components/common/Button.tsx'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'
import {ChoiceInput} from '../../../components/button/ChoiceInput.tsx'
import {Select} from '../../../components/common/Select.tsx'

// the value a date box holds , in local time
function dateInput(date:string | null | undefined){
    return date ? new Date(date).toLocaleDateString('en-CA') : '';
}

// a new promo code , or the picked one to edit
export function PromoForm({promo , onCancel} : PromoFormProps){
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {saving:isSaving , saveStatus , codeError} = useSelector((state:RootState)=>state.promo);
    const formRef = useRef<HTMLFormElement | null>(null);
    const [useType , setType] = useState<PromoType>(promo?.type ?? 'percent');
    const [descriptionCount , setDescriptionCount] = useState<number>(promo?.description?.length ?? 0);
    const [errors , setErrors] = useState<PromoErrors>({});
    // the calendar fields keep their day here , as yyyy-mm-dd
    const [useStarts , setStarts] = useState<string>(dateInput(promo?.startsAt));
    const [useEnds , setEnds] = useState<string>(dateInput(promo?.endsAt));
    // a new code waits here for a yes in the confirm modal
    const [useNewBody , setNewBody] = useState<PromoBody | null>(null);

    // an edit scrolls the form into view , the list may be long
    useEffect(()=>{
        if(promo){
            formRef.current?.scrollIntoView({behavior:'smooth' , block:'start'});
        }
    },[])

    // an old 'saved' must not empty this form , so the status is idle while it is shown
    useEffect(()=>{
        dispatch(resetSaveStatus());
        return ()=>{
            dispatch(resetSaveStatus());
        };
    },[])

    // the thunk shows the toast and loads the list again , a saved new code leaves the form empty for the next one
    useEffect(()=>{
        if(saveStatus==='saved'){
            formRef.current?.reset();
            setType('percent');
            setStarts('');
            setEnds('');
            setDescriptionCount(0);
            dispatch(resetSaveStatus());
            onCancel();
        }
    },[saveStatus])

    function clearError(field:PromoField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // the code is always capital letters and numbers , typing clears the taken code message too
    function handleCode(field:HTMLInputElement | HTMLTextAreaElement){
        field.value = field.value.toUpperCase();
        clearError('code');
        dispatch(clearCodeError());
    }

    function handleType(value:string){
        setType(value as PromoType);
        clearError('type');
        clearError('value');
    }

    function handleDescription(value:string){
        setDescriptionCount(value.length);
        clearError('description');
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = {...Object.fromEntries(form) , startsAt:useStarts , endsAt:useEnds};
        try{
            const values = await promoSchema.validate(data , {abortEarly:false});
            setErrors({});

            // the date boxes hold a day , a code starts at the start of its first day and ends at the end of its last
            const body:PromoBody = {
                code:values.code,
                type:values.type as PromoType,
                value:values.value,
                maxDiscount:values.type==='percent' ? values.maxDiscount ?? null : null,
                minOrder:values.minOrder ?? 0,
                startsAt:new Date(`${values.startsAt}T00:00:00`).toISOString(),
                endsAt:new Date(`${values.endsAt}T23:59:59`).toISOString(),
                usageLimit:values.usageLimit ?? null,
                perUserLimit:values.perUserLimit,
                isActive:form.has('isActive'),
                description:values.description ?? ''
            };
            // a new code asks first , an edit saves right away
            if(promo){
                dispatch(savePromo({id:promo._id , body , token:auth.accessToken ?? ''}));
            }
            else{
                setNewBody(body);
            }
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                setErrors(collectErrors(err));
            }
        }
    }

    return(
        <>
            <form data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} ref={formRef} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="card w-[40%] max-lg:w-[100%] min-w-0">
                <div className="card-head">
                    <h3 className="panel-title">{promo ? 'Edit promo code' : 'New promo code'}</h3>
                    {promo && <Button onClick={onCancel} label="Cancel" variant="green-text" className="cursor-pointer"></Button>}
                </div>

                <div className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                    <div>
                        <Input label="Code" name="code" maxLength={20} defaultValue={promo?.code} placeholder="WELCOME10" autoComplete="off" isRequired={true} error={errors.code || codeError} onChange={handleCode}></Input>
                        <p className="small-text muted-soft mt-[4px]">4 to 20 capital letters or numbers</p>
                    </div>

                    <div className="flex gap-[12px] max-sm:flex-col max-sm:gap-[20px]">
                        <div className="flex-1 min-w-0">
                            <label htmlFor="type" className="block eyebrow">Type <span className="red-text">*</span></label>
                            <Select name="type" id="type" value={useType} onChange={(value)=>handleType(value)} className="mt-[8px]" options={[{value:'percent' , label:'Percent off'} , {value:'flat' , label:'Flat amount off'}]}></Select>
                            {errors.type && <p className="red-text">{errors.type}</p>}
                        </div>

                        <div className="flex-1 min-w-0">
                            <Input label="Value" name="value" inputMode="decimal" defaultValue={promo?.value} placeholder={useType==='percent' ? '10' : '100'} autoComplete="off" isRequired={true} error={errors.value} onChange={()=>clearError('value')}></Input>
                            <p className="small-text muted-soft mt-[4px]">{useType==='percent' ? 'Whole number , 1 to 90' : 'Rupees off'}</p>
                        </div>
                    </div>

                    <div className="flex gap-[12px] max-sm:flex-col max-sm:gap-[20px]">
                        {useType==='percent' &&
                            <div className="flex-1 min-w-0">
                                <Input label="Max discount" name="maxDiscount" inputMode="decimal" defaultValue={promo?.maxDiscount ?? ''} placeholder="200" autoComplete="off" error={errors.maxDiscount} onChange={()=>clearError('maxDiscount')}></Input>
                                <p className="small-text muted-soft mt-[4px]">Empty means no cap</p>
                            </div>
                        }

                        <div className="flex-1 min-w-0">
                            <Input label="Min order" name="minOrder" inputMode="decimal" defaultValue={promo?.minOrder ?? ''} placeholder="0" autoComplete="off" error={errors.minOrder} onChange={()=>clearError('minOrder')}></Input>
                            <p className="small-text muted-soft mt-[4px]">Items total in rupees</p>
                        </div>
                    </div>

                    <div className="flex gap-[12px] max-sm:flex-col max-sm:gap-[20px]">
                        <div className="flex-1 min-w-0">
                            <DateInput label="Starts" name="startsAt" value={useStarts} isRequired={true} error={errors.startsAt} onChange={(value)=>{setStarts(value);clearError('startsAt');clearError('endsAt')}}></DateInput>
                        </div>

                        <div className="flex-1 min-w-0">
                            <DateInput label="Ends" name="endsAt" value={useEnds} isRequired={true} error={errors.endsAt} onChange={(value)=>{setEnds(value);clearError('endsAt')}}></DateInput>
                        </div>
                    </div>

                    <div className="flex gap-[12px] max-sm:flex-col max-sm:gap-[20px]">
                        <div className="flex-1 min-w-0">
                            <Input label="Usage limit" name="usageLimit" inputMode="numeric" defaultValue={promo?.usageLimit ?? ''} placeholder="100" autoComplete="off" error={errors.usageLimit} onChange={()=>clearError('usageLimit')}></Input>
                            <p className="small-text muted-soft mt-[4px]">Empty means unlimited</p>
                        </div>

                        <div className="flex-1 min-w-0">
                            <Input label="Per user limit" name="perUserLimit" inputMode="numeric" defaultValue={promo?.perUserLimit ?? 1} placeholder="1" autoComplete="off" isRequired={true} error={errors.perUserLimit} onChange={()=>clearError('perUserLimit')}></Input>
                            <p className="small-text muted-soft mt-[4px]">Uses for each shopper</p>
                        </div>
                    </div>

                    <div>
                        {/* the error takes the hint's place next to the counter , so it goes in the note */}
                        <Input label="Description" name="description" isTextarea={true} rows={3} defaultValue={promo?.description} placeholder="10% off your first order" note={<div className="flex justify-between gap-[12px] mt-[4px]">
                            {errors.description ? <p className="red-text">{errors.description}</p> : <p className="small-text muted-soft">Shown to the shopper when the code is applied</p>}
                            <p className={`small-text shrink-0 ${descriptionCount > 120 ? 'red-text' : 'muted-soft'}`}>{descriptionCount}/120</p>
                        </div>} onChange={(field)=>handleDescription(field.value)}></Input>
                    </div>

                    <label className="flex items-center gap-[8px] cursor-pointer">
                        <ChoiceInput type="checkbox" name="isActive" defaultChecked={promo ? promo.isActive : true} className="cursor-pointer"></ChoiceInput>
                        <span className="label">Active</span>
                        <span className="text-muted-sm">Shoppers can only use an active code</span>
                    </label>

                    <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : promo ? 'Save changes' : 'Create promo code'} className="self-stretch max-lg:self-end max-sm:self-stretch disabled:opacity-40"></Button>
                </div>
            </form>

            {/* outside the form , a submit inside the modal would reach the form's submit too */}
            {useNewBody && <ConfirmModal icon="fa-ticket" title="Create promo code?" text={`${useNewBody.code} (${useNewBody.type==='percent' ? `${useNewBody.value}%` : `₹${useNewBody.value}`} off) will be added to your promo codes.`} label="Create" action={()=>dispatch(savePromo({id:'' , body:useNewBody , token:auth.accessToken ?? ''}))} onClose={()=>setNewBody(null)}></ConfirmModal>}
        </>
    )
}
