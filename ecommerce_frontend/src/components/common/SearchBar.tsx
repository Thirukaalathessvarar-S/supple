import {Link , useNavigate , useSearchParams} from 'react-router'
import {useState , useEffect , useRef} from 'react'
import {useSelector} from 'react-redux'
import * as yup from 'yup'
import type {RootState} from '../../store/store'
import type {SearchBarProps} from '../../interfaces/types.ts'
import {searchSchema} from '../../validation/searchSchema.ts'
import {SEARCH_DELAY_MS} from '../../constants/homeProducts.ts'
import useDebounce from '../../hooks/UseDebounce.ts'
import {Input} from './Input.tsx'
import {Button} from './Button.tsx'
import {productPath} from '../../utils/productPath.ts'

export function SearchBar({id , variant , errorVariant , onSearch} : SearchBarProps){
    const navigate = useNavigate();
    // the search term lives in the url , so home and the header always agree
    const [searchParams] = useSearchParams();
    const query = searchParams.get('search') ?? '';
    const [error,setError] = useState<string>('');
    const [term,setTerm] = useState<string>(query);
    // only this box's own typing searches , the other box just follows the url
    const [isTyped,setTyped] = useState<boolean>(false);
    const typedTerm = useDebounce(term , SEARCH_DELAY_MS);
    // the first 5 products of the home list , sliced outside the selector so it returns the same array
    const items = useSelector((state:RootState)=>state.homeProduct.items);
    const topProducts = items.slice(0 , 5);
    const [isOpen,setOpen] = useState<boolean>(false);
    const [activeIndex,setActiveIndex] = useState<number>(-1);      // -1 is no row , enter then sends the search
    const formRef = useRef<HTMLFormElement | null>(null);
    const isListShown = isOpen && query!=='' && error==='' && topProducts.length > 0;

    // the url changed from outside (clear search , back button) , so the box shows it , keys typed since the last search stay
    const [lastQuery,setLastQuery] = useState<string>(query);
    if(query!==lastQuery){
        setLastQuery(query);
        if(query!==typedTerm.trim()){
            setTerm(query);
            setTyped(false);
        }
    }

    // typing stopped , so search without closing the menu
    useEffect(()=>{
        if(isTyped && typedTerm.trim()!==query){
            handleSearch(typedTerm , false);
        }
    },[typedTerm])

    // a click outside the box and its list closes the list
    useEffect(()=>{
        if(!isOpen){
            return;
        }
        function handleOutside(event:MouseEvent){
            if(!formRef.current?.contains(event.target as Node)){
                handleClose();
            }
        }
        document.addEventListener('mousedown' , handleOutside);
        return ()=>{
            document.removeEventListener('mousedown' , handleOutside);
        };
    },[isOpen])

    function handleClose(){
        setOpen(false);
        setActiveIndex(-1);
    }

    function handleType(text:string){
        setTerm(text);
        setTyped(true);
        setActiveIndex(-1);
        setOpen(true);
    }

    function handlePick(productId:string , slug?:string){
        handleClose();
        onSearch?.();
        navigate(productPath(productId , slug));
    }

    // empties the box and ends the search , the box keeps focus so typing can start again
    function handleClear(){
        setTerm('');
        setTyped(false);
        setError('');
        handleClose();
        if(query!==''){
            navigate('/#product-listing' , {replace:true});
        }
    }

    // arrows move through the list , enter opens the row , escape closes the list
    function handleKey(event:React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>){
        if(event.key==='Escape' && isOpen){
            event.preventDefault();
            handleClose();
        }
        else if(event.key==='Tab'){
            handleClose();
        }
        else if(!isListShown){
            return;
        }
        else if(event.key==='ArrowDown'){
            event.preventDefault();
            setActiveIndex((prev)=>Math.min(prev + 1 , topProducts.length - 1));
        }
        else if(event.key==='ArrowUp'){
            event.preventDefault();
            setActiveIndex((prev)=>Math.max(prev - 1 , -1));
        }
        else if(event.key==='Enter' && topProducts[activeIndex]){
            event.preventDefault();      // the row opens , the form is not sent
            handlePick(topProducts[activeIndex]._id , topProducts[activeIndex].slug);
        }
    }

    async function handleSearch(text:string , isSubmit:boolean){
        try{
            await searchSchema.validate({search:text} ,  {abortEarly:false});
            setError('');
            const search = text.trim();

            if(isSubmit){
                onSearch?.();
            }
            // the home list loads the results from the url , the #product-listing hash scrolls to them , typing replaces the history entry instead of adding one per pause
            navigate(search==='' ? '/#product-listing' : `/?search=${encodeURIComponent(search)}#product-listing` , {replace:!isSubmit});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setError(err.message);
                return;
            }
            throw err;
        }
    }

    return(
        <form ref={formRef} onSubmit={(event)=>{event.preventDefault();handleClose();handleSearch(term , true)}} className={`relative ${variant}`}>
            <Input id={id} name="search" placeholder="search" value={term} variant={`input-search ${term!=='' ? 'input-action' : ''}`} error={error} errorVariant={errorVariant} onChange={(field)=>handleType(field.value)} onKeyDown={handleKey} onFocus={()=>setOpen(true)}>
                {term!=='' && <Button onMouseDown={(event)=>event.preventDefault()} onClick={handleClear} title="Clear" icon="fa-solid fa-xmark fa-fw" variant="search-select-clear" className="absolute top-[50%] right-[52px] -translate-y-1/2"></Button>}
                <Button type="submit" title="Search" icon="fa-solid fa-magnifying-glass" variant="input-icon-btn"></Button>
            </Input>

            {/* only while a search is on , so a category list never shows here */}
            {isListShown &&
                <ul className="search-select-panel">
                    {topProducts.map((product , index)=>(
                        <li key={product._id}><Link to={productPath(product._id , product.slug)} tabIndex={-1} onMouseMove={()=>setActiveIndex(index)} onClick={()=>{handleClose();onSearch?.()}} className={`search-result ${index===activeIndex ? 'search-select-option-active' : ''}`}>{product.title}</Link></li>
                    ))}
                </ul>
            }
        </form>
    )
}
