import {useRef , useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import type {ShareModalProps} from '../../interfaces/types.ts'
import {getShareLinks} from '../../utils/shareLinks.ts'
import {Button} from '../common/Button.tsx'

export function ShareModal({url , text , onClose} : ShareModalProps){
    useScrollLock();
    const shareRef = useRef<HTMLDialogElement | null>(null);
    const [isCopied , setCopied] = useState<boolean>(false);
    const shareLinks = getShareLinks(url , text);

    useEffect(()=>{
        if(!shareRef.current?.open){
            shareRef.current?.showModal();
        }
    },[])

    async function handleCopy(){
        try{
            await navigator.clipboard.writeText(url);
            setCopied(true);
            toast.success('Link copied');
        }
        catch{
            toast.error('Unable to copy link');
        }
    }

    return(
        <dialog ref={shareRef} onCancel={onClose} onClick={(event)=>{if(event.target===event.currentTarget){onClose()}}} className="card m-auto w-[100%] max-sm:w-[92%] max-w-[480px] p-[0px] text-[var(--ink)] backdrop:bg-[rgba(21,24,35,0.6)]">
            <div className="card-head">
                <p className="text-[length:var(--h3-size)] leading-[calc(var(--h3-size)+4px)] font-semibold text-[color:var(--ink)]">Share this product</p>
                <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
            </div>
            <div className="flex flex-col gap-[20px] p-[24px] max-sm:p-[16px]">
                <div className="flex flex-wrap justify-between gap-y-[12px]">
                    {shareLinks.map((share)=>(
                        <a key={share.label} href={share.href} target="_blank" rel="noopener noreferrer" title={`Share on ${share.label}`} className="share-tile group">
                            <span className="share-icon"><i className={`${share.icon} fa-fw`}></i></span>
                            <span className="text-muted-sm font-[400]">{share.label}</span>
                        </a>
                    ))}
                </div>
                <div className="share-link">
                    <p className="text-muted-sm font-[400] truncate">{url}</p>
                    <Button onClick={handleCopy} icon={isCopied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} label={isCopied ? 'Copied' : 'Copy'} className="shrink-0 gap-[6px]"></Button>
                </div>
            </div>
        </dialog>
    )
}
