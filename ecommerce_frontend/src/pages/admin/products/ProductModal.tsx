import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import useScrollLock from '../../../hooks/UseScrollLock.ts'
import useFilePreview from '../../../hooks/UseFilePreview.ts'
import {saveProduct} from '../../../store/asyncThunk/adminProductThunk.ts'
import {resetSaveStatus} from '../../../store/slice/adminProductPage/adminProductPageSlice.ts'
import {fetchProductDetails} from '../../../store/asyncThunk/productThunk.ts'
import {fetchCategories} from '../../../store/asyncThunk/categoryThunk.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import type {ProductBody , ProductModalProps , ProductErrors , ProductField , SaveProductQuery} from '../../../interfaces/types.ts'
import {imageError , imageTypes} from '../../../utils/imageFile.ts'
import {productSchema} from '../../../validation/productSchema.ts'
import {splitTags} from '../../../utils/splitTags.ts'
import {collectErrors} from '../../../utils/collectErrors.ts'
import {Input} from '../../../components/common/Input.tsx'
import {Button} from '../../../components/common/Button.tsx'
import {Select} from '../../../components/common/Select.tsx'
import {SearchSelect} from '../../../components/common/SearchSelect.tsx'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'
import {defaultReturnPolicy , defaultWarranty , defaultShipping , returnPolicyOptions , warrantyOptions , shippingOptions} from '../../../constants/productPolicies.ts'

// the server takes width , height and depth together , so one or two alone is not enough
function missingSizeErrors(data:{[key:string]:FormDataEntryValue}){
    const sizes = [String(data.width ?? '').trim() , String(data.height ?? '').trim() , String(data.depth ?? '').trim()];
    const filled = sizes.filter((size)=>size!=='').length;
    const errors: ProductErrors = {};
    if(filled===0 || filled===3){
        return errors;
    }
    if(sizes[0]===''){
        errors.width = 'Width is required when height or depth is set';
    }
    if(sizes[1]===''){
        errors.height = 'Height is required when width or depth is set';
    }
    if(sizes[2]===''){
        errors.depth = 'Depth is required when width or height is set';
    }
    return errors;
}

export function ProductModal({product , onClose , onSaved} : ProductModalProps){
    useScrollLock();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {items:categories , loading:categoriesLoading , error:categoriesError} = useSelector((state:RootState)=>state.category);
    const {saving:isSaving , saveStatus} = useSelector((state:RootState)=>state.adminProductPage);
    const productDetail = useSelector((state:RootState)=>state.productDetail);
    const [errors , setErrors] = useState<ProductErrors>({});
    const [useSave , setSave] = useState<SaveProductQuery | null>(null);
    const [keptImages , setKeptImages] = useState<string[]>([]);
    const {files:newImages , addFiles , removeFile} = useFilePreview();
    // the edit form waits for its own request , the slice may still hold another product
    const [detailRequestId , setDetailRequestId] = useState<string>('');
    const isDetailLoaded = detailRequestId!=='' && productDetail.latestRequestId===detailRequestId && !productDetail.loading;
    const detail = isDetailLoaded && productDetail.error==='' ? productDetail.item : null;
    const isLoading = product!==null && !isDetailLoaded;
    // saved urls first , then the new images , so the cover stays the first saved image
    const previewImages = [...keptImages , ...newImages.map((image)=>image.preview)];

    useEffect(()=>{
        dispatch(fetchCategories());
    },[])

    // the select needs the list , a failed load is only a toast
    useEffect(()=>{
        if(!categoriesLoading && categoriesError!==''){
            toast.error('categories could not load');
        }
    },[categoriesLoading , categoriesError])

    // an old 'saved' must not close this one , so the status is idle while it is open
    useEffect(()=>{
        dispatch(resetSaveStatus());
        return ()=>{
            dispatch(resetSaveStatus());
        };
    },[])

    // the thunk shows the toast , the page loads the same page again and the modal closes
    useEffect(()=>{
        if(saveStatus==='saved'){
            onSaved();
            onClose();
            dispatch(resetSaveStatus());
        }
    },[saveStatus])

    function clearError(field:ProductField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // edit loads the latest saved product , so the form never shows an old copy
    useEffect(()=>{
        if(product){
            const request = dispatch(fetchProductDetails(product._id));
            setDetailRequestId(request.requestId);
        }
    },[product])

    // the saved images start in the form once the product is here
    useEffect(()=>{
        if(!isDetailLoaded){
            return;
        }
        if(productDetail.item && productDetail.error===''){
            setKeptImages(productDetail.item.images);
        }
        else{
            toast.error('product could not load');
        }
    },[isDetailLoaded])

    function handleImages(input:HTMLInputElement){
        const files = Array.from(input.files ?? []);
        input.value = '';      // lets the same file be picked again after removing it
        const picked: File[] = [];
        const skipped: string[] = [];
        let message = '';
        files.forEach((file)=>{
            const error = imageError(file);
            if(error!==''){
                message = error;
                skipped.push(file.name);
                return;
            }
            picked.push(file);
        });
        // one bad file gets its own reason , several get one line that names them all
        if(skipped.length > 1){
            message = `Images must be PNG or JPEG files up to 2 MB , skipped: ${skipped.join(' , ')}`;
        }
        addFiles(picked);
        setErrors(prev => ({ ...prev, images: message }));
    }

    function removeImage(image:string){
        if(image.startsWith('blob:')){
            removeFile(image);
        }
        else{
            setKeptImages(prev => prev.filter((item)=>item!==image));
        }
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        const isImageMissing = previewImages.length===0;
        const sizeErrors = missingSizeErrors(data);
        const isSizeMissing = Object.keys(sizeErrors).length > 0;
        try{
            const values = await productSchema(product!==null).validate(data , {abortEarly:false});
            if(isImageMissing || isSizeMissing){
                setErrors({...sizeErrors , images:isImageMissing ? 'Images are required' : ''});
                return;
            }
            setErrors({});

            // an empty text box saves '' and empty tags save [] , so an edit can clear them
            const body: ProductBody = {title:values.title , category:values.category , brand:values.brand ?? '' , price:values.price ?? 0 , discount:values.discount ?? 0 , rating:values.rating ?? 0 , stock:values.stock ?? 0 , description:values.description , tags:splitTags(values.tags) , returnPolicy:values.returnPolicy ?? '' , warrantyInformation:values.warrantyInformation ?? '' , shippingInformation:values.shippingInformation ?? '' , images:keptImages};
            if(values.weight!==undefined){
                body.weight = values.weight;
            }
            if(values.width && values.height && values.depth){
                body.dimensions = {width:values.width , height:values.height , depth:values.depth};
            }
            // only the new images are uploaded , saved images keep their urls
            const files = newImages.map((image)=>image.file);
            // the shop changes , so the admin confirms first
            setSave({id:product?._id ?? '' , body , files , token:auth.accessToken ?? ''});
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                const newErrors: ProductErrors = collectErrors(err);
                if(isImageMissing){
                    newErrors.images = 'Images are required';
                }
                setErrors({...sizeErrors , ...newErrors});
            }
        }
    }

    return(
        <>
            <div className="modal-overlay">
                {isLoading ?
                    <div className="card my-auto w-[100%] max-w-[760px] p-[24px]"><p className="text-muted-sm">Loading product</p></div>
                    : <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="card modal-scroll w-[100%] max-w-[760px] flex flex-col text-[var(--ink)]">
                        <div className="card-head">
                            <div className="flex flex-col gap-[4px]">
                                <h3 className="panel-title">{product ? 'Edit product' : 'Add product'}</h3>
                                <p className="text-muted-sm">{product ? 'Change the details and save.' : 'Fill in the details and add the product images. The SKU is made for you.'}</p>
                                {/* the server makes the sku on create and it never changes , so it is only shown */}
                                {product && detail && <p className="text-muted-sm">SKU <span className="label">{detail.sku}</span></p>}
                            </div>
                            <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                        </div>

                        <div className="flex flex-wrap gap-[16px] p-[24px] max-sm:p-[16px]">
                            <div className="w-[100%] flex flex-col gap-[12px]">
                                <div>
                                    <Input label="Images" id="images" type="file" accept={imageTypes} isMultiple={true} isRequired={true} error={errors.images} note={<p className="small-text muted-soft mt-[4px]">PNG or JPEG , up to 2 MB each. The first image is the cover</p>} onChange={(field)=>handleImages(field as HTMLInputElement)}></Input>
                                </div>

                                {previewImages.length > 0 &&
                                    <div className="flex flex-wrap gap-[12px]">
                                        {previewImages.map((image , index)=>(
                                            <div key={`${image}-${index}`} className="relative w-[15%] max-sm:w-[30%] flex flex-col gap-[4px]">
                                                <img src={image} alt={`product image ${index + 1}`} className="w-[100%] aspect-square object-cover rounded-[10px] bg-[var(--tint)]"></img>
                                                <Button onClick={()=>removeImage(image)} title="Remove image" icon="fa-solid fa-xmark" variant="image-remove"></Button>
                                                {index===0 && <span className="badge-discount self-start">Cover</span>}
                                            </div>
                                        ))}
                                    </div>
                                }
                            </div>

                            <div className="w-[100%]">
                                <Input label="Product name" name="title" maxLength={120} defaultValue={detail?.title} placeholder="product name" isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <label htmlFor="category" className="block eyebrow">Category <span className="red-text">*</span></label>
                                {/* key remounts the select when categories arrive , so defaultValue can pick the saved one */}
                                <Select key={categories.length} name="category" id="category" defaultValue={detail?.category?._id ?? ''} onChange={()=>clearError('category')} className="mt-[8px]" options={[{value:'' , label:'select category'} , ...categories.map((category)=>({value:category._id , label:category.name}))]}></Select>
                                {errors.category && <p className="red-text">{errors.category}</p>}
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Brand" name="brand" maxLength={60} defaultValue={detail?.brand} placeholder="brand name"></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Price (₹)" name="price" type="number" min={1} max={1000000} step={1} defaultValue={detail?.price} placeholder="0.00" isRequired={true} error={errors.price} onChange={()=>clearError('price')}></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Stock" name="stock" type="number" min={product ? 0 : 1} max={100000} step={1} defaultValue={detail?.stock} placeholder={product ? '0' : '1'} isRequired={true} error={errors.stock} onChange={()=>clearError('stock')}></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Discount (%)" name="discount" type="number" min={0} max={90} step={0.01} defaultValue={detail?.discount} placeholder="0" error={errors.discount} onChange={()=>clearError('discount')}></Input>
                                <p className="small-text muted-soft mt-[4px]">Optional , 0 to 90. Leave empty for no discount</p>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Rating" name="rating" type="number" min={0} max={5} step={0.1} defaultValue={detail?.rating} placeholder="0" error={errors.rating} onChange={()=>clearError('rating')}></Input>
                                <p className="small-text muted-soft mt-[4px]">Optional , 0 to 5. Leave empty for 0</p>
                            </div>

                            <div className="w-[100%]">
                                <Input label="Description" name="description" isTextarea={true} maxLength={2000} defaultValue={detail?.description} placeholder="short description shown on the product page" isRequired={true} error={errors.description} onChange={()=>clearError('description')}></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Weight (kg)" name="weight" type="number" min={0.001} max={1000} step={0.001} defaultValue={detail?.weight} placeholder="0.5" error={errors.weight} onChange={()=>clearError('weight')}></Input>
                            </div>

                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Tags" name="tags" defaultValue={detail?.tags?.join(' , ')} placeholder="summer , cotton" error={errors.tags} onChange={()=>clearError('tags')}></Input>
                                <p className="small-text muted-soft mt-[4px]">Separate with commas , up to 10</p>
                            </div>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <Input label="Width" name="width" maxLength={12} defaultValue={detail?.dimensions?.width} placeholder="71.6mm" error={errors.width} onChange={()=>clearError('width')}></Input>
                            </div>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <Input label="Height" name="height" maxLength={12} defaultValue={detail?.dimensions?.height} placeholder="147.6mm" error={errors.height} onChange={()=>clearError('height')}></Input>
                            </div>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <Input label="Depth" name="depth" maxLength={12} defaultValue={detail?.dimensions?.depth} placeholder="7.8mm" error={errors.depth} onChange={()=>clearError('depth')}></Input>
                            </div>

                            <p className="w-[100%] small-text muted-soft">Size is optional , fill all three with mm , cm or m</p>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <label htmlFor="returnPolicy" className="block eyebrow">Return policy</label>
                                <div className="mt-[8px]"><SearchSelect name="returnPolicy" id="returnPolicy" options={returnPolicyOptions} defaultValue={detail?.returnPolicy || defaultReturnPolicy} allowCustom={true} placeholder="Pick or type a return policy" onChange={()=>clearError('returnPolicy')}></SearchSelect></div>
                                {errors.returnPolicy && <p className="red-text">{errors.returnPolicy}</p>}
                            </div>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <label htmlFor="warrantyInformation" className="block eyebrow">Warranty</label>
                                <div className="mt-[8px]"><SearchSelect name="warrantyInformation" id="warrantyInformation" options={warrantyOptions} defaultValue={detail?.warrantyInformation || defaultWarranty} allowCustom={true} placeholder="Pick or type a warranty" onChange={()=>clearError('warrantyInformation')}></SearchSelect></div>
                                {errors.warrantyInformation && <p className="red-text">{errors.warrantyInformation}</p>}
                            </div>

                            <div className="w-[31%] max-sm:w-[100%]">
                                <label htmlFor="shippingInformation" className="block eyebrow">Shipping</label>
                                <div className="mt-[8px]"><SearchSelect name="shippingInformation" id="shippingInformation" options={shippingOptions} defaultValue={detail?.shippingInformation || defaultShipping} allowCustom={true} placeholder="Pick or type a shipping time" onChange={()=>clearError('shippingInformation')}></SearchSelect></div>
                                {errors.shippingInformation && <p className="red-text">{errors.shippingInformation}</p>}
                            </div>
                        </div>

                        <div className="flex flex-wrap justify-end gap-[12px] py-[20px] px-[24px] max-sm:px-[16px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : product ? 'Save changes' : 'Save product'} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                }
            </div>
            {/* outside the form , a submit inside the modal would reach the form's submit too */}
            {useSave && <ConfirmModal icon="fa-box" title={product ? 'Save product changes?' : 'Add product?'} text={product ? `${useSave.body.title} will change to these details in the shop.` : `${useSave.body.title} will be added to the shop.`} label={product ? 'Save' : 'Add'} action={()=>dispatch(saveProduct(useSave))} onClose={()=>setSave(null)}></ConfirmModal>}
        </>
    )
}
