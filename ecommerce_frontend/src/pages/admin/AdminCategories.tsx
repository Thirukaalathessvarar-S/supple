import {useState , useEffect , useRef} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {fetchCategories , saveCategory , removeCategory} from '../../store/asyncThunk/categoryThunk.ts'
import {resetSaveStatus , resetRemoveStatus} from '../../store/slice/category/categorySlice.ts'
import {fetchAdminProducts} from '../../store/asyncThunk/adminProductThunk.ts'
import {CategoryView} from '../../components/modal/CategoryView.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {categorySchema} from '../../validation/categorySchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {Category , CategoryBody , CategoryErrors} from '../../interfaces/types.ts'
import {isPngOrJpeg , isSmallImage , imageTypes} from '../../utils/imageFile.ts'
import {AdminPageHeader} from '../../components/admin/AdminPageHeader.tsx'
import useFilePreview from '../../hooks/UseFilePreview.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'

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

export function AdminCategories(){
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const dispatch = useDispatch<AppDispatch>();
    const {items , loading , error , saving:isSaving , saveStatus , removeStatus} = useSelector((state:RootState)=>state.category);
    const {items:products , loading:productsLoading , error:productsError} = useSelector((state:RootState)=>state.adminProduct);
    const formRef = useRef<HTMLFormElement | null>(null);
    const [useEdit , setEdit] = useState<Category | null>(null);
    const [useDelete , setDelete] = useState<Category | null>(null);
    const [useNewBody , setNewBody] = useState<CategoryBody | null>(null);
    // a picked file shows from its blob url , otherwise the saved image of the category being edited
    const image = useFilePreview();
    const cover = useFilePreview();
    const useFile = image.files[0]?.file ?? null;
    const useCoverFile = cover.files[0]?.file ?? null;
    const previewImage = image.files[0]?.preview ?? useEdit?.image ?? '';
    const coverPreview = cover.files[0]?.preview ?? useEdit?.coverImage ?? '';
    const [descriptionCount , setDescriptionCount] = useState<number>(0);
    const [errors , setErrors] = useState<CategoryErrors>({});
    const [useView , setView] = useState<Category | null>(null);

    useEffect(()=>{
        // the view panel shows a category's products from this list , so it is loaded once here
        dispatch(fetchCategories());
        dispatch(fetchAdminProducts());
    },[])

    // an old 'saved' must not reset the form , so both statuses are idle while the page is open
    useEffect(()=>{
        dispatch(resetSaveStatus());
        dispatch(resetRemoveStatus());
        return ()=>{
            dispatch(resetSaveStatus());
            dispatch(resetRemoveStatus());
        };
    },[])

    // the thunk shows the toast and loads the list again , a saved form empties for the next one
    useEffect(()=>{
        if(saveStatus==='saved'){
            formRef.current?.reset();
            handleCancel();
            dispatch(resetSaveStatus());
        }
    },[saveStatus])

    // a deleted category that was open in the form leaves the form
    useEffect(()=>{
        if(removeStatus==='saved'){
            if(useEdit && !items.some((category)=>category._id===useEdit._id)){
                handleCancel();
            }
            dispatch(resetRemoveStatus());
        }
    },[removeStatus])

    function handleEdit(category:Category){
        setEdit(category);
        image.clearFiles();
        cover.clearFiles();
        setDescriptionCount(category.description?.length ?? 0);
        setErrors({});
        formRef.current?.scrollIntoView({behavior:'smooth' , block:'start'});
    }

    // edit from the view panel closes it , the form is on the page behind
    function handleViewEdit(category:Category){
        setView(null);
        handleEdit(category);
    }

    function handleCancel(){
        setEdit(null);
        image.clearFiles();
        cover.clearFiles();
        setDescriptionCount(0);
        setErrors({});
    }

    function handleImage(input:HTMLInputElement){
        const file = input.files?.[0] ?? null;
        setErrors(prev => ({ ...prev, image: '' }));
        if(!file){
            return;
        }
        const message = imageError(file);
        if(message!==''){
            input.value = '';
            image.clearFiles();
            setErrors(prev => ({ ...prev, image: message }));
            return;
        }
        image.replaceFile(file);
    }

    function handleCoverImage(input:HTMLInputElement){
        const file = input.files?.[0] ?? null;
        setErrors(prev => ({ ...prev, coverImage: '' }));
        if(!file){
            return;
        }
        const message = imageError(file).replace('Image' , 'Cover image');
        if(message!==''){
            input.value = '';
            cover.clearFiles();
            setErrors(prev => ({ ...prev, coverImage: message }));
            return;
        }
        cover.replaceFile(file);
    }

    function handleDescription(value:string){
        setDescriptionCount(value.length);
        setErrors(prev => ({ ...prev, description: '' }));
    }

    function handleRemove(category:Category){
        dispatch(removeCategory({id:category._id , token:auth.accessToken ?? ''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        const isImageMissing = !useEdit && !useFile;
        try{
            const values = await categorySchema.validate(data , {abortEarly:false});
            if(isImageMissing){
                setErrors({image:'Image is required'});
                return;
            }
            setErrors({});

            // only newly picked files are uploaded , an edit without one keeps the current image
            const body = {name:values.name , image:useEdit?.image ?? '' , coverImage:useEdit?.coverImage ?? '' , description:values.description ?? ''};
            // a new category and an edit both ask first
            setNewBody(body);
        }
        catch(err){
            if (err instanceof yup.ValidationError) {
                const newErrors: CategoryErrors = collectErrors(err);
                if(isImageMissing){
                    newErrors.image = 'Image is required';
                }
                setErrors(newErrors);
            }
        }
    }

    return(
        <>
            <AdminPageHeader crumb="Categories" title="Product categories" subtitle="Group products so shoppers can browse by category."></AdminPageHeader>

            {error!=='' && <p className="red-text mb-[16px]">categories could not load , try again later</p>}

            <section id="admin-categories" className="flex items-start gap-[24px] max-lg:flex-col mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1300} className="card w-[62%] max-lg:w-[100%] min-w-0 overflow-hidden">
                    <div className="card-head"><h3 className="panel-title">All categories</h3><span className="tag">{items.length} total</span></div>

                    <div className="flex flex-col">
                        <div className="product-row eyebrow text-[var(--muted)] bg-[var(--bg-soft)]">
                            <span className="flex-1 min-w-0">Category</span>
                            <span className="w-[16%] max-sm:w-[20%]">Products</span>
                            <span className="w-[24%] max-sm:w-[32%]">Actions</span>
                        </div>

                        {/* a reload after save keeps the old rows on screen , so only the first load shows this */}
                        {loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">Loading categories</p>}
                        {!loading && items.length===0 && <p className="text-muted-sm py-[20px] px-[24px]">No categories yet</p>}

                        {items.map((category)=>(
                            <div key={category._id} onClick={()=>setView(category)} title="View products" className={`product-row cursor-pointer ${useEdit?._id===category._id ? 'bg-[var(--tint)]' : ''}`}>
                                <div className="flex-1 min-w-0 flex items-center gap-[12px]">
                                    <img src={category.image} alt={category.name} className="max-w-[40px] shrink-0 aspect-square object-cover rounded-[10px] bg-[var(--tint)] max-sm:hidden"></img>
                                    <div className="flex flex-col gap-[4px] min-w-0">
                                        <p className="card-title truncate">{category.name}</p>
                                        {category.productCount > 0 && <p className="text-muted-sm truncate">Move its products to delete it</p>}
                                    </div>
                                </div>
                                <span className="label w-[16%] max-sm:w-[20%] flex items-center gap-[6px]"><i className="fa-solid fa-box text-[length:12px] text-[color:var(--muted)]"></i>{String(category.productCount).padStart(2,'0')}</span>
                                {/* edit and delete stay on this row , so their clicks do not open the view panel */}
                                <div onClick={(event)=>event.stopPropagation()} className="w-[24%] max-sm:w-[32%] flex justify-start gap-[4px]">
                                    <Button onClick={()=>handleEdit(category)} title="Edit" icon="fa-solid fa-pen" variant="btn-icon btn-icon-slim"></Button>
                                    <Button onClick={()=>setDelete(category)} isDisabled={category.productCount > 0} title={category.productCount > 0 ? 'Move its products first' : 'Delete'} icon="fa-solid fa-trash text-red-600" variant="btn-icon btn-icon-slim" className="disabled:opacity-40"></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <form data-aos="fade-left" data-aos-once={true} data-aos-duration={1300} key={useEdit?._id ?? 'new'} ref={formRef} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate className="card w-[35%] max-lg:w-[100%] min-w-0">
                    <div className="card-head">
                        <h3 className="panel-title">{useEdit ? 'Edit category' : 'New category'}</h3>
                        {useEdit && <Button onClick={handleCancel} label="Cancel" variant="green-text" className="cursor-pointer"></Button>}
                    </div>

                    <div className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                        <div>
                            <Input label="Name" name="name" maxLength={50} defaultValue={useEdit?.name} placeholder="skin care" isRequired={true} error={errors.name} note={<p className="small-text muted-soft mt-[4px]">{useEdit ? 'Letters and spaces only , its products follow the new name' : 'Letters and spaces only , used in the shop url'}</p>} onChange={()=>setErrors(prev => ({ ...prev, name: '' }))}></Input>
                        </div>

                        <div>
                            <Input label="Image" id="image" type="file" accept={imageTypes} isRequired={!useEdit} error={errors.image} note={<p className="small-text muted-soft mt-[4px]">{useEdit ? 'PNG or JPEG , up to 2 MB. Leave empty to keep the current image' : 'PNG or JPEG , up to 2 MB'}</p>} onChange={(field)=>handleImage(field as HTMLInputElement)}></Input>
                            {previewImage!=='' && <img src={previewImage} alt="category preview" className="max-w-[120px] aspect-square object-cover rounded-[10px] bg-[var(--tint)] mt-[12px]"></img>}
                        </div>

                        <div>
                            <Input label="Cover image" id="coverImage" type="file" accept={imageTypes} error={errors.coverImage} note={<p className="small-text muted-soft mt-[4px]">{useEdit ? 'Wide picture for the home page popular picks , PNG or JPEG , up to 2 MB. Leave empty to keep the current one' : 'Wide picture for the home page popular picks , PNG or JPEG , up to 2 MB'}</p>} onChange={(field)=>handleCoverImage(field as HTMLInputElement)}></Input>
                            {coverPreview!=='' && <img src={coverPreview} alt="cover preview" className="max-w-[240px] aspect-[16/10] object-cover rounded-[10px] bg-[var(--tint)] mt-[12px]"></img>}
                        </div>

                        <div>
                            {/* the error takes the hint's place next to the counter , so it goes in the note */}
                            <Input label="Description" name="description" isTextarea={true} rows={4} defaultValue={useEdit?.description} placeholder="skin care , make up and more" note={<div className="flex justify-between gap-[12px] mt-[4px]">
                                {errors.description ? <p className="red-text">{errors.description}</p> : <p className="small-text muted-soft">Shown in the home page popular picks</p>}
                                <p className={`small-text shrink-0 ${descriptionCount > 300 ? 'red-text' : 'muted-soft'}`}>{descriptionCount}/300</p>
                            </div>} onChange={(field)=>handleDescription(field.value)}></Input>
                        </div>

                        <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : useEdit ? 'Save changes' : 'Create category'} className="self-stretch max-lg:self-end max-sm:self-stretch disabled:opacity-40"></Button>
                    </div>
                </form>
            </section>

            {useView &&
                <CategoryView category={useView} products={products.filter((product)=>product.category?._id===useView._id)} loading={productsLoading && products.length===0} error={productsError} onClose={()=>setView(null)} onEdit={handleViewEdit}></CategoryView>
            }
            {/* outside the form , a submit inside the modal would reach the form's submit too */}
            {useNewBody && <ConfirmModal icon="fa-layer-group" title={useEdit ? 'Save category changes?' : 'Create category?'} text={useEdit ? `${useNewBody.name} will change to these details.` : `${useNewBody.name} will be added to the shop categories.`} label={useEdit ? 'Save' : 'Create'} action={()=>dispatch(saveCategory({id:useEdit?._id ?? '' , body:useNewBody , imageFile:useFile , coverFile:useCoverFile , token:auth.accessToken ?? ''}))} onClose={()=>setNewBody(null)}></ConfirmModal>}
            {useDelete && <ConfirmModal icon="fa-trash" title="Delete category?" text={`${useDelete.name} will be removed. This cannot be undone.`} label="Delete" variant="btn-danger" action={()=>handleRemove(useDelete)} onClose={()=>setDelete(null)}></ConfirmModal>}
        </>
    )
}
