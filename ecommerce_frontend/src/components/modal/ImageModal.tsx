import {useRef , useEffect} from 'react'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import type {ImageModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

export function ImageModal({img , alt , onClose} : ImageModalProps){
    useScrollLock();
    const imageRef = useRef<HTMLDialogElement | null>(null);

    useEffect(()=>{
        if(!imageRef.current?.open){
            imageRef.current?.showModal();
        }
    },[])

    // a click on the empty space around the image closes it , a click on the image does not
    return(
        <dialog ref={imageRef} onCancel={onClose} onClick={(event)=>{if(event.target===event.currentTarget){onClose()}}} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[600px] p-[0px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
            <div className="card-head">
                <p className="text-[length:var(--h3-size)] leading-[calc(var(--h3-size)+4px)] font-[400] text-[color:var(--ink)] truncate">{alt}</p>
                <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
            </div>
            <div className="flex p-[24px] max-sm:p-[16px]">
                <img src={img} alt={alt} className="w-[100%] aspect-square object-contain bg-[var(--tint)] rounded-[24px]"></img>
            </div>
        </dialog>
    )
}
