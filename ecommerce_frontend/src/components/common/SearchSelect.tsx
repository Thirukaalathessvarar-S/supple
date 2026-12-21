import {useState , useEffect , useRef} from 'react'
import type {SearchSelectProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'

// a long list the user types to narrow , the hidden input carries the picked value to FormData
export function SearchSelect({options , name , id , defaultValue , placeholder , onChange , sendValues , allowCustom} : SearchSelectProps){
    // with sendValues the box shows a label and sends its value , so a saved value starts as its label
    const startLabel = sendValues ? (Object.keys(sendValues).find((label)=>sendValues[label]===defaultValue) ?? defaultValue ?? '') : (defaultValue ?? '');
    const [value , setValue] = useState<string>(startLabel);
    const [query , setQuery] = useState<string>(startLabel);
    const [isOpen , setOpen] = useState<boolean>(false);
    const [activeIndex , setActiveIndex] = useState<number>(0);
    const [isUp , setUp] = useState<boolean>(false);
    const boxRef = useRef<HTMLDivElement | null>(null);
    const listRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    // the picked value in the box shows the whole list , typed text narrows it , starts-with first
    const search = query.trim().toLowerCase();
    const isTyping = search!=='' && query!==value;
    const starts = options.filter((option)=>option.toLowerCase().startsWith(search));
    const contains = options.filter((option)=>!option.toLowerCase().startsWith(search) && option.toLowerCase().includes(search));
    const matches = isTyping ? [...starts , ...contains] : options;

    useEffect(()=>{
        if(!isOpen){
            return;
        }
        function handleOutside(event:MouseEvent){
            if(!boxRef.current?.contains(event.target as Node)){
                handleClose();
            }
        }
        document.addEventListener('mousedown' , handleOutside);
        return ()=>{
            document.removeEventListener('mousedown' , handleOutside);
        };
    },[isOpen , query , value])

    // a field near the bottom of a dialog or page scrolls just enough to show the whole list
    useEffect(()=>{
        if(isOpen){
            listRef.current?.scrollIntoView({block:'nearest'});
        }
    },[isOpen])

    // keeps the highlighted row in view , only the list scrolls , never the page
    useEffect(()=>{
        const list = listRef.current;
        const row = list?.children[activeIndex] as HTMLElement | undefined;
        if(!isOpen || !list || !row){
            return;
        }
        if(row.offsetTop < list.scrollTop){
            list.scrollTop = row.offsetTop;
        }
        else if(row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight){
            list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
        }
    },[isOpen , activeIndex])

    function handleOpen(){
        if(!isOpen){
            // a dialog clips what hangs below it , so the room is measured to the dialog edge , else the window edge
            const edge = boxRef.current?.closest('dialog')?.getBoundingClientRect().bottom ?? window.innerHeight;
            const room = edge - (boxRef.current?.getBoundingClientRect().bottom ?? 0);
            setUp(room < 300);      // the list is at most 280px tall
            setActiveIndex(Math.max(options.indexOf(value) , 0));
            setOpen(true);
        }
    }

    function handlePick(option:string){
        setValue(option);
        setQuery(option);
        setOpen(false);
        onChange?.(option);
    }

    // text that is not a picked option is never kept , an exact name still counts , a box that allows custom text keeps it
    function handleClose(){
        const exact = options.find((option)=>option.toLowerCase()===query.trim().toLowerCase());
        if(exact && exact!==value){
            handlePick(exact);
            return;
        }
        if(allowCustom && query.trim()!=='' && query.trim()!==value){
            handlePick(query.trim());
            return;
        }
        setQuery(value);
        setOpen(false);
    }

    function handleType(value:string){
        setQuery(value);
        setActiveIndex(0);
        setOpen(true);
    }

    function handleClear(){
        setValue('');
        setQuery('');
        setActiveIndex(0);
        setOpen(true);
        onChange?.('');
        inputRef.current?.focus();
    }

    // true when the list used the key , then enter does not send the form and escape does not close the dialog around it
    function handleKey(key:string){
        if(key==='ArrowDown'){
            if(!isOpen){
                handleOpen();
                return true;
            }
            setActiveIndex((prev)=>Math.min(prev + 1 , matches.length - 1));
            return true;
        }
        else if(key==='ArrowUp'){
            setActiveIndex((prev)=>Math.max(prev - 1 , 0));
            return true;
        }
        else if(key==='Enter' && isOpen){
            if(matches[activeIndex]){
                handlePick(matches[activeIndex]);
            }
            else if(allowCustom && query.trim()!==''){
                handlePick(query.trim());
            }
            return true;
        }
        else if(key==='Escape' && isOpen){
            handleClose();
            return true;
        }
        else if(key==='Tab' && isOpen){
            handleClose();
        }
        return false;
    }

    return(
        <>
            <div ref={boxRef} className="relative">
                {/* nothing is sent until a value is picked , like a select on its placeholder */}
                {value!=='' && <input type="hidden" name={name} value={sendValues?.[value] ?? value}></input>}
                <i className="fa-solid fa-magnifying-glass absolute left-[14px] top-[50%] -translate-y-1/2 text-[var(--muted-soft)]"></i>
                <input ref={inputRef} id={id} value={query} onChange={(event)=>handleType(event.target.value)} onFocus={handleOpen} onClick={handleOpen} onKeyDown={(event)=>{if(handleKey(event.key)){event.preventDefault();event.stopPropagation()}}} placeholder={placeholder} autoComplete="chrome-off" spellCheck={false} autoCorrect="off" autoCapitalize="off" className={`input input-icon ${query!=='' ? 'search-select-input-filled' : 'search-select-input'}`}></input>
                <div className="absolute right-[12px] top-[50%] -translate-y-1/2 flex items-center gap-[4px]">
                    {query!=='' && <Button onClick={handleClear} title="Clear" icon="fa-solid fa-xmark fa-fw" variant="search-select-clear"></Button>}
                    <i className={`fa-solid fa-chevron-down fa-fw small-text text-[var(--muted)] pointer-events-none transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
                </div>

                {isOpen &&
                    <div ref={listRef} className={`search-select-panel ${isUp ? 'search-select-panel-up' : ''}`}>
                        {matches.length===0 ? <p className="text-muted-sm py-[10px] px-[12px]">{allowCustom ? `no match , press enter to use '${query.trim()}'` : `no match for '${query.trim()}'`}</p>
                        : matches.map((option , index)=>(
                            <Button key={option} tabIndex={-1} onMouseDown={(event)=>event.preventDefault()} onMouseMove={()=>setActiveIndex(index)} onClick={()=>handlePick(option)} label={option} variant="search-select-option" className={`${index===activeIndex ? 'search-select-option-active' : ''} ${option===value ? 'search-select-option-chosen' : ''}`}></Button>
                        ))}
                    </div>
                }
            </div>
        </>
    )
}
