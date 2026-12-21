import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {saveBanner} from '../../store/asyncThunk/bannerThunk.ts'
import {fetchCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {fetchAdminProducts} from '../../store/asyncThunk/adminProductThunk.ts'
import {resetSaveStatus} from '../../store/slice/banner/bannerSlice.ts'
import {isPngOrJpeg , isSmallImage} from '../../utils/imageFile.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {bannerSchema} from '../../validation/bannerSchema.ts'
import {bannerImageProps} from '../../constants/heroBanner.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {BannerDraft , BannerModalProps , BannerErrors , BannerField , BannerImageSlot , BannerFiles , BannerPreviews , BannerImageKeys , SaveBannerQuery} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'
import {ConfirmModal} from './ConfirmModal.tsx'
import {Input} from '../common/Input.tsx'
import {ImageField} from '../common/ImageField.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {Checkbox} from '../button/Checkbox.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {shopPageSearch} from '../../utils/shopPages.ts'
import {BannerPreview} from '../card/BannerPreview.tsx'

// the picked file is checked here , yup only checks the text fields
function imageError(file:File){
    if(!isPngOrJpeg(file)){
        return 'Image must be a PNG or JPEG file';
    }
    if(!isSmallImage(file)){
        return 'Image must be 2 MB or smaller';
    }
    return '';
}

// the text boxes as they are now , the preview follows them
function readDraft(formElement:HTMLFormElement): BannerDraft{
    const form = new FormData(formElement);
    const text = (name:string)=>String(form.get(name) ?? '');
    return {line1:text('line1') , line2:text('line2') , line3:text('line3') , line4:text('line4') , eyebrow:text('eyebrow') , description:text('description') , tagline:text('tagline')};
}

// a picked file is shown from a blob url , free it once it is not shown anymore
function freePreview(preview:string){
    if(preview.startsWith('blob:')){
        URL.revokeObjectURL(preview);
    }
}

export function BannerModal({banner , onClose} : BannerModalProps){
    useScrollLock();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {saving:isSaving , saveStatus} = useSelector((state:RootState)=>state.banner);
    const categories = useSelector((state:RootState)=>state.category.items);
    const products = useSelector((state:RootState)=>state.adminProduct.items);
    const [isShown , setShown] = useState<boolean>(banner?.isActive ?? true);
    const [useStart , setStart] = useState<string>(banner?.startsAt ?? '');
    const [useEnd , setEnd] = useState<string>(banner?.endsAt ?? '');

    const [useDraft , setDraft] = useState<BannerDraft>({line1:banner?.line1 ?? '' , line2:banner?.line2 ?? '' , line3:banner?.line3 ?? '' , line4:banner?.line4 ?? '' , eyebrow:banner?.eyebrow ?? '' , description:banner?.description ?? '' , tagline:banner?.tagline ?? ''});
    const [errors , setErrors] = useState<BannerErrors>({});
    const [useSave , setSave] = useState<SaveBannerQuery | null>(null);
    const [files , setFiles] = useState<BannerFiles>({topImage:null , midImage:null , boxImage:null});
    const [previews , setPreviews] = useState<BannerPreviews>({topImage:banner?.topImage ?? '' , midImage:banner?.midImage ?? '' , boxImage:banner?.boxImage ?? ''});
    const [imageKeys , setImageKeys] = useState<BannerImageKeys>({topImage:0 , midImage:0 , boxImage:0});
    const hasBox = previews.boxImage!=='';

    // the categories may have changed since the list was loaded
    useEffect(()=>{
        dispatch(fetchCategories());
        dispatch(fetchAdminProducts());
    },[])

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetSaveStatus());
        return ()=>{
            dispatch(resetSaveStatus());
        };
    },[])

    // the thunk shows the toast and loads the list again , the modal only closes on a save
    useEffect(()=>{
        if(saveStatus==='saved'){
            onClose();
            dispatch(resetSaveStatus());
        }
    },[saveStatus])

    // escape closes the form , unless a save is running
    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape' && !isSaving){
                onClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    },[isSaving])

    useEffect(()=>{
        return ()=>freePreview(previews.topImage);
    },[previews.topImage])

    useEffect(()=>{
        return ()=>freePreview(previews.midImage);
    },[previews.midImage])

    useEffect(()=>{
        return ()=>freePreview(previews.boxImage);
    },[previews.boxImage])

    function clearError(field:BannerField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    function handleImage(slot:BannerImageSlot , input:HTMLInputElement){
        const file = input.files?.[0] ?? null;
        clearError(slot);
        if(!file){
            return;
        }
        const message = imageError(file);
        if(message!==''){
            input.value = '';
            setErrors(prev => ({ ...prev, [slot]: message }));
            return;
        }
        setFiles(prev => ({ ...prev, [slot]: file }));
        setPreviews(prev => ({ ...prev, [slot]: URL.createObjectURL(file) }));
    }

    // removes the image , the save then clears it on the server too
    function removeImage(slot:BannerImageSlot){
        setFiles(prev => ({ ...prev, [slot]: null }));
        setPreviews(prev => ({ ...prev, [slot]: '' }));
        setImageKeys(prev => ({ ...prev, [slot]: prev[slot] + 1 }));
        clearError(slot);
        if(slot==='boxImage'){
            clearError('boxImageAlt');
        }
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        // the top and middle images are needed , the box alt text only with a box image
        const imageErrors: BannerErrors = {};
        for(const prop of bannerImageProps){
            if(prop.isRequired && previews[prop.slot]===''){
                imageErrors[prop.slot] = `${prop.label} is required`;
            }
        }
        if(hasBox && String(data.boxImageAlt ?? '').trim()===''){
            imageErrors.boxImageAlt = 'Box image alt text is required when there is a box image';
        }
        if(useStart!=='' && useEnd!=='' && useEnd < useStart){
            imageErrors.endsAt = 'Show until must be on or after Show from';
        }
        try{
            const values = await bannerSchema.validate(data , {abortEarly:false});
            if(Object.keys(imageErrors).length > 0){
                setErrors(imageErrors);
                return;
            }
            setErrors({});

            // the body keeps the saved urls , the thunk uploads a newly picked file and uses its url instead
            // an empty box image clears it on the server
            const body = {line1:values.line1 , line2:values.line2 , line3:values.line3 , line4:values.line4 , eyebrow:values.eyebrow , description:values.description , tagline:values.tagline , topImage:banner?.topImage ?? '' , topImageAlt:values.topImageAlt , midImage:banner?.midImage ?? '' , midImageAlt:values.midImageAlt , boxImage:hasBox ? (banner?.boxImage ?? '') : '' , boxImageAlt:hasBox ? (values.boxImageAlt ?? '') : '' , link:values.link , isActive:isShown , startsAt:useStart , endsAt:useEnd};
            // the home page changes , so the admin confirms first
            setSave({id:banner?._id ?? '' , body , files:{topImage:files.topImage , midImage:files.midImage , boxImage:hasBox ? files.boxImage : null} , token:auth.accessToken ?? ''});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                const newErrors: BannerErrors = collectErrors(err);
                setErrors({...newErrors , ...imageErrors});
            }
        }
    }

    return(
        <>
            <div className="modal-overlay">
                <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} onChange={(event)=>setDraft(readDraft(event.currentTarget))} noValidate className="card modal-scroll w-[100%] max-w-[560px] flex flex-col text-[var(--ink)]">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px]">
                            <h3 className="panel-title">{banner ? 'Edit banner' : 'Add banner'}</h3>
                            <p className="text-muted-sm">{banner ? 'Change the details and save.' : 'Fill in the details. The top and middle images are needed.'}</p>
                        </div>
                        <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                    </div>

                    <div className="flex flex-wrap gap-[16px] p-[24px] max-sm:p-[16px]">
                        {/* stays at the top of the form while the fields below it scroll , phones keep it in the flow */}
                        <div className="banner-preview-sticky">
                            <p className="eyebrow">Preview</p>
                            <BannerPreview draft={useDraft} previews={previews}></BannerPreview>
                        </div>

                        <div className="w-[100%] flex flex-col gap-[4px]">
                            <p className="eyebrow">Headline</p>
                            <p className="small-text muted-soft">Written letter by letter in four lines. Line 2 is the widest one</p>
                        </div>
                        <div className="w-[48%] max-sm:w-[100%]">
                            <Input label="Headline first line" name="line1" maxLength={10} defaultValue={banner?.line1} placeholder="UPGRADE" isRequired={true} error={errors.line1} onChange={()=>clearError('line1')}></Input>
                        </div>
                        <div className="w-[48%] max-sm:w-[100%]">
                            <Input label="Headline second line" name="line2" maxLength={15} defaultValue={banner?.line2} placeholder="YOUR EVERYDAY" isRequired={true} error={errors.line2} onChange={()=>clearError('line2')}></Input>
                        </div>
                        <div className="w-[48%] max-sm:w-[100%]">
                            <Input label="Headline third line" name="line3" maxLength={10} defaultValue={banner?.line3} placeholder="WITH A" isRequired={true} error={errors.line3} onChange={()=>clearError('line3')}></Input>
                        </div>
                        <div className="w-[48%] max-sm:w-[100%]">
                            <Input label="Headline fourth line" name="line4" maxLength={10} defaultValue={banner?.line4} placeholder="STYLE" isRequired={true} error={errors.line4} onChange={()=>clearError('line4')}></Input>
                        </div>

                        <div className="w-[100%]">
                            <Input label="Small heading" name="eyebrow" maxLength={30} defaultValue={banner?.eyebrow} placeholder="FRESH PICKS!" isRequired={true} error={errors.eyebrow} onChange={()=>clearError('eyebrow')}></Input>
                        </div>

                        <div className="w-[100%]">
                            <Input label="Paragraph" name="description" isTextarea={true} rows={3} maxLength={160} defaultValue={banner?.description} placeholder="Made for smart shoppers who want top quality at a fair price." isRequired={true} error={errors.description} onChange={()=>clearError('description')}></Input>
                        </div>

                        <div className="w-[100%]">
                            <Input label="Tagline" name="tagline" maxLength={60} defaultValue={banner?.tagline} placeholder="( Everything You Love, All in One Place )" isRequired={true} error={errors.tagline} onChange={()=>clearError('tagline')}></Input>
                        </div>

                        <div className="w-[100%] flex flex-col gap-[12px] pt-[16px] border-solid border-t-[1px] border-[var(--line)]">
                            <div>
                                <label htmlFor="link" className="block eyebrow">Shop now button opens <span className="red-text">*</span></label>
                                <div className="mt-[8px]"><SearchSelect key={categories.length + products.length} name="link" id="link" {...shopPageSearch(categories , banner?.link ?? '' , products)} defaultValue={banner?.link || '/#product-listing'} placeholder="Search a category or product" onChange={()=>clearError('link')}></SearchSelect></div>
                                {errors.link && <p className="red-text">{errors.link}</p>}
                            </div>
                            <Checkbox label="Show on the home page" checked={isShown} onChange={()=>setShown(prev=>!prev)}></Checkbox>
                            <div className="flex flex-wrap gap-[16px]">
                                <div className="w-[48%] max-sm:w-[100%]">
                                    <DateInput label="Show from" name="startsAt" value={useStart} icon="fa-calendar" onChange={(value)=>{setStart(value);clearError('endsAt')}}></DateInput>
                                </div>
                                <div className="w-[48%] max-sm:w-[100%]">
                                    <DateInput label="Show until" name="endsAt" value={useEnd} icon="fa-calendar" error={errors.endsAt} onChange={(value)=>{setEnd(value);clearError('endsAt')}}></DateInput>
                                </div>
                            </div>
                            <p className="small-text muted-soft">Leave the dates empty to show it every day</p>
                        </div>

                        {bannerImageProps.map((prop)=>(
                            <div key={prop.slot} className="w-[100%] flex flex-col gap-[12px] pt-[16px] border-solid border-t-[1px] border-[var(--line)]">
                                <ImageField key={imageKeys[prop.slot]} label={prop.label} id={prop.slot} preview={previews[prop.slot]} note={prop.note} isRequired={prop.isRequired} error={errors[prop.slot]} onPick={(input)=>handleImage(prop.slot , input)} onRemove={()=>removeImage(prop.slot)}></ImageField>
                                <Input label={`${prop.label} alt text`} name={prop.alt} maxLength={160} defaultValue={banner?.[prop.alt]} placeholder="what the picture shows" isRequired={prop.isRequired || hasBox} error={errors[prop.alt]} onChange={()=>clearError(prop.alt)}></Input>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap justify-end gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
                        <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                        <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : banner ? 'Save changes' : 'Save banner'} className="disabled:opacity-40"></Button>
                    </div>
                </form>
            </div>
            {/* outside the form , a submit inside the modal would reach the form's submit too */}
            {useSave && <ConfirmModal icon="fa-image" title={banner ? 'Save banner changes?' : 'Add banner?'} text={banner ? 'The banner will change to these details on the home page.' : 'The new banner will be added to the home page banners.'} label={banner ? 'Save' : 'Add'} action={()=>dispatch(saveBanner(useSave))} onClose={()=>setSave(null)}></ConfirmModal>}
        </>
    )
}
