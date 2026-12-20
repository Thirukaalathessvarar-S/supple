import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {saveSale} from '../../../store/asyncThunk/saleThunk.ts'
import {fetchCategories} from '../../../store/asyncThunk/categoryThunk.ts'
import {fetchAdminProducts} from '../../../store/asyncThunk/adminProductThunk.ts'
import {SearchSelect} from '../../../components/common/SearchSelect.tsx'
import {shopPageSearch} from '../../../utils/shopPages.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import {saleSchema} from '../../../validation/saleSchema.ts'
import {imageError} from '../../../utils/imageFile.ts'
import {collectErrors} from '../../../utils/collectErrors.ts'
import type {SaleFormProps , SaleBody , SaleErrors , SaleField , SaleImageSlot , SaleFiles , SalePreviews , SaleImageKeys} from '../../../interfaces/types.ts'
import {Input} from '../../../components/common/Input.tsx'
import {ImageField} from '../../../components/common/ImageField.tsx'
import {ColorInput} from '../../../components/common/ColorInput.tsx'
import {Button} from '../../../components/common/Button.tsx'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'

// the page gives it a new key after a save , so it starts again from the saved sale
export function SaleForm({sale} : SaleFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const isSaving = useSelector((state:RootState)=>state.sale.saving);
    const categories = useSelector((state:RootState)=>state.category.items);
    const products = useSelector((state:RootState)=>state.adminProduct.items);

    // the button picks from the shop's own pages , the categories may have changed since they loaded
    useEffect(()=>{
        dispatch(fetchCategories());
        dispatch(fetchAdminProducts());
    },[])
    const [errors , setErrors] = useState<SaleErrors>({});
    const [files , setFiles] = useState<SaleFiles>({leftImage:null , rightImage:null , bgImage:null});
    // the saved images show first , a picked file or a remove changes them
    const [previews , setPreviews] = useState<SalePreviews>({leftImage:sale?.leftImage ?? '' , rightImage:sale?.rightImage ?? '' , bgImage:sale?.bgImage ?? ''});
    const [imageKeys , setImageKeys] = useState<SaleImageKeys>({leftImage:0 , rightImage:0 , bgImage:0});
    // the checked body waits here for a yes in the confirm modal
    const [useBody , setBody] = useState<SaleBody | null>(null);

    function clearError(field:SaleField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    function handleImage(slot:SaleImageSlot , input:HTMLInputElement){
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

    function removeImage(slot:SaleImageSlot){
        setFiles(prev => ({ ...prev, [slot]: null }));
        setPreviews(prev => ({ ...prev, [slot]: '' }));
        setImageKeys(prev => ({ ...prev, [slot]: prev[slot] + 1 }));
        clearError(slot);
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        // the left and right images are needed , the background image is not
        const imageErrors: SaleErrors = {};
        if(previews.leftImage===''){
            imageErrors.leftImage = 'Left image is required';
        }
        if(previews.rightImage===''){
            imageErrors.rightImage = 'Right image is required';
        }
        try{
            const values = await saleSchema.validate(data , {abortEarly:false});
            if(Object.keys(imageErrors).length > 0){
                setErrors(imageErrors);
                return;
            }
            setErrors({});
            // the body keeps the saved urls , the thunk uploads a newly picked file and uses its url instead
            const body = {heading:values.heading , description:values.description , link:values.link , bgColor:values.bgColor , leftImage:sale?.leftImage ?? '' , leftImageAlt:values.leftImageAlt , rightImage:sale?.rightImage ?? '' , rightImageAlt:values.rightImageAlt , bgImage:previews.bgImage==='' ? '' : sale?.bgImage ?? ''};
            setBody(body);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...imageErrors});
            }
        }
    }

    return(
        <>
            <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate id="admin-sale" className="flex flex-wrap items-start gap-[24px] mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="card w-[48%] max-lg:w-[100%] overflow-hidden">
                    <div className="card-head"><h3 className="panel-title">Images</h3></div>
                    <div className="flex flex-col gap-[16px] p-[24px] max-sm:p-[16px]">
                        <ImageField key={`left-${imageKeys.leftImage}`} label="Left image" id="leftImage" preview={previews.leftImage} note="Required , PNG or JPEG , up to 2 MB" isRequired={true} error={errors.leftImage} onPick={(input)=>handleImage('leftImage' , input)} onRemove={()=>removeImage('leftImage')}></ImageField>
                        <Input label="Left image alt text" name="leftImageAlt" maxLength={160} defaultValue={sale?.leftImageAlt} placeholder="what the picture shows" isRequired={true} error={errors.leftImageAlt} onChange={()=>clearError('leftImageAlt')}></Input>

                        <div className="flex flex-col gap-[16px] pt-[16px] border-solid border-t-[1px] border-[var(--line)]">
                            <ImageField key={`right-${imageKeys.rightImage}`} label="Right image" id="rightImage" preview={previews.rightImage} note="Required , PNG or JPEG , up to 2 MB" isRequired={true} error={errors.rightImage} onPick={(input)=>handleImage('rightImage' , input)} onRemove={()=>removeImage('rightImage')}></ImageField>
                            <Input label="Right image alt text" name="rightImageAlt" maxLength={160} defaultValue={sale?.rightImageAlt} placeholder="what the picture shows" isRequired={true} error={errors.rightImageAlt} onChange={()=>clearError('rightImageAlt')}></Input>
                        </div>

                        <div className="pt-[16px] border-solid border-t-[1px] border-[var(--line)]">
                            <ImageField key={`bg-${imageKeys.bgImage}`} label="Background image" id="bgImage" preview={previews.bgImage} note="Optional , PNG or JPEG , up to 2 MB. Covers the background colour" isRequired={false} error={errors.bgImage} onPick={(input)=>handleImage('bgImage' , input)} onRemove={()=>removeImage('bgImage')}></ImageField>
                        </div>
                    </div>
                </div>

                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} className="card w-[48%] max-lg:w-[100%] overflow-hidden">
                    <div className="card-head"><h3 className="panel-title">Text and colour</h3></div>
                    <div className="flex flex-col gap-[16px] p-[24px] max-sm:p-[16px]">
                        <Input label="Heading" name="heading" maxLength={40} defaultValue={sale?.heading} placeholder="Big Summer Sale" isRequired={true} error={errors.heading} onChange={()=>clearError('heading')} note={<p className="small-text muted-soft mt-[4px]">The last word shows a little bolder</p>}></Input>
                        <Input label="Description" name="description" isTextarea={true} rows={3} maxLength={120} defaultValue={sale?.description} placeholder="Phones and laptops at their lowest prices of the season." isRequired={true} error={errors.description} onChange={()=>clearError('description')}></Input>
                        <div>
                            <label htmlFor="link" className="block eyebrow">Shop Now button opens <span className="red-text">*</span></label>
                            <div className="mt-[8px]"><SearchSelect key={categories.length + products.length} name="link" id="link" {...shopPageSearch(categories , sale?.link ?? '' , products)} defaultValue={sale?.link || '/#product-listing'} placeholder="Search a category or product" onChange={()=>clearError('link')}></SearchSelect></div>
                            {errors.link && <p className="red-text">{errors.link}</p>}
                        </div>
                        <ColorInput label="Background colour" name="bgColor" defaultValue={sale?.bgColor ?? '#000000'} isRequired={true} error={errors.bgColor} onChange={()=>clearError('bgColor')} note={<p className="small-text muted-soft mt-[4px]">Shows when there is no background image , the text turns dark on a light colour</p>}></ColorInput>
                    </div>
                </div>

                <div className="w-[100%] flex justify-end">
                    <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save sale section'} className="disabled:opacity-40"></Button>
                </div>
            </form>
            {useBody && <ConfirmModal icon="fa-tags" title="Save sale section?" text="The sale section on the home page will change to these details." label="Save" action={()=>dispatch(saveSale({body:useBody , files , token:auth.accessToken ?? ''}))} onClose={()=>setBody(null)}></ConfirmModal>}
        </>
    )
}
