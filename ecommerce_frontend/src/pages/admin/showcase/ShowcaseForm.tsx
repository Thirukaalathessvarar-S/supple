import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import {saveShowcase} from '../../../store/asyncThunk/showcaseThunk.ts'
import {fetchCategories} from '../../../store/asyncThunk/categoryThunk.ts'
import {fetchAdminProducts} from '../../../store/asyncThunk/adminProductThunk.ts'
import type {RootState , AppDispatch} from '../../../store/store.ts'
import {showcaseSchema} from '../../../validation/showcaseSchema.ts'
import {showcaseTiles} from '../../../constants/showcaseTiles.ts'
import {imageError} from '../../../utils/imageFile.ts'
import {collectErrors} from '../../../utils/collectErrors.ts'
import type {ShowcaseFormProps , ShowcaseBody , ShowcaseErrors , ShowcaseField , ShowcaseImageSlot , ShowcaseFiles , ShowcasePreviews , ShowcaseImageKeys} from '../../../interfaces/types.ts'
import {Input} from '../../../components/common/Input.tsx'
import {SearchSelect} from '../../../components/common/SearchSelect.tsx'
import {shopPageSearch} from '../../../utils/shopPages.ts'
import {ImageField} from '../../../components/common/ImageField.tsx'
import {Button} from '../../../components/common/Button.tsx'
import {ConfirmModal} from '../../../components/modal/ConfirmModal.tsx'

// the page gives it a new key after a save , so it starts again from the saved showcase
export function ShowcaseForm({showcase} : ShowcaseFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const isSaving = useSelector((state:RootState)=>state.showcase.saving);
    const categories = useSelector((state:RootState)=>state.category.items);
    const products = useSelector((state:RootState)=>state.adminProduct.items);
    const [errors , setErrors] = useState<ShowcaseErrors>({});
    const [files , setFiles] = useState<ShowcaseFiles>({image1:null , image2:null , image3:null , image4:null});
    // the saved images show first , a picked file or a remove changes them
    const [previews , setPreviews] = useState<ShowcasePreviews>({image1:showcase?.image1 ?? '' , image2:showcase?.image2 ?? '' , image3:showcase?.image3 ?? '' , image4:showcase?.image4 ?? ''});
    const [imageKeys , setImageKeys] = useState<ShowcaseImageKeys>({image1:0 , image2:0 , image3:0 , image4:0});
    // the checked body waits here for a yes in the confirm modal
    const [useBody , setBody] = useState<ShowcaseBody | null>(null);

    useEffect(()=>{
        dispatch(fetchCategories());
        dispatch(fetchAdminProducts());
    },[])

    function clearError(field:ShowcaseField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    function handleImage(slot:ShowcaseImageSlot , input:HTMLInputElement){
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

    function removeImage(slot:ShowcaseImageSlot){
        setFiles(prev => ({ ...prev, [slot]: null }));
        setPreviews(prev => ({ ...prev, [slot]: '' }));
        setImageKeys(prev => ({ ...prev, [slot]: prev[slot] + 1 }));
        clearError(slot);
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        // every tile needs its image
        const imageErrors: ShowcaseErrors = {};
        for(const tile of showcaseTiles){
            if(previews[tile.image]===''){
                imageErrors[tile.image] = 'Image is required';
            }
        }
        try{
            const values = await showcaseSchema.validate(data , {abortEarly:false});
            if(Object.keys(imageErrors).length > 0){
                setErrors(imageErrors);
                return;
            }
            setErrors({});
            // the body keeps the saved urls , the thunk uploads a newly picked file and uses its url instead
            const body = {...values , image1:showcase?.image1 ?? '' , image2:showcase?.image2 ?? '' , image3:showcase?.image3 ?? '' , image4:showcase?.image4 ?? ''};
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
            <form onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} noValidate id="admin-showcase" className="flex flex-wrap items-start gap-[24px] mb-[120px] max-lg:mb-[90px] max-sm:mb-[60px]">
                {showcaseTiles.map((tile)=>(
                    <div key={tile.image} data-aos="fade-up" data-aos-once={true} data-aos-duration={1300} className="card w-[48%] max-lg:w-[100%] overflow-hidden">
                        <div className="card-head"><h3 className="panel-title lining-nums">{tile.label}</h3></div>
                        <div className="flex flex-col gap-[16px] p-[24px] max-sm:p-[16px]">
                            <ImageField key={imageKeys[tile.image]} label="Image" id={tile.image} preview={previews[tile.image]} note="Required , PNG or JPEG , up to 2 MB" isRequired={true} error={errors[tile.image]} onPick={(input)=>handleImage(tile.image , input)} onRemove={()=>removeImage(tile.image)}></ImageField>
                            <Input label="Image alt text" name={tile.imageAlt} maxLength={160} defaultValue={showcase?.[tile.imageAlt]} placeholder="what the picture shows" isRequired={true} error={errors[tile.imageAlt]} onChange={()=>clearError(tile.imageAlt)}></Input>
                            <Input label="Title" name={tile.title} maxLength={24} defaultValue={showcase?.[tile.title]} placeholder="Apple Vision Pro" isRequired={true} error={errors[tile.title]} onChange={()=>clearError(tile.title)} note={<p className="small-text muted-soft mt-[4px]">{tile.titleNote}</p>}></Input>
                            <Input label="Description" name={tile.description} isTextarea={true} rows={3} maxLength={150} defaultValue={showcase?.[tile.description]} placeholder="An immersive way to experience entertainment" isRequired={true} error={errors[tile.description]} onChange={()=>clearError(tile.description)}></Input>
                            <div>
                                <label htmlFor={tile.link} className="block eyebrow">Tile opens <span className="red-text">*</span></label>
                                <div className="mt-[8px]"><SearchSelect key={categories.length + products.length} name={tile.link} id={tile.link} {...shopPageSearch(categories , showcase?.[tile.link] ?? '' , products)} defaultValue={showcase?.[tile.link] || '/#product-listing'} placeholder="Search a category or product" onChange={()=>clearError(tile.link)}></SearchSelect></div>
                                {errors[tile.link] && <p className="red-text">{errors[tile.link]}</p>}
                                <p className="small-text muted-soft mt-[4px]">{tile.link==='link' ? 'The Shop now button opens this page' : 'A tap on the tile opens this page'}</p>
                            </div>
                        </div>
                    </div>
                ))}

                <div className="w-[100%] flex justify-end">
                    <Button type="submit" isDisabled={isSaving} label={isSaving ? 'Saving...' : 'Save showcase'} className="disabled:opacity-40"></Button>
                </div>
            </form>
            {useBody && <ConfirmModal icon="fa-table-cells-large" title="Save showcase?" text="The four tiles on the home page will change to these details." label="Save" action={()=>dispatch(saveShowcase({body:useBody , files , token:auth.accessToken ?? ''}))} onClose={()=>setBody(null)}></ConfirmModal>}
        </>
    )
}
