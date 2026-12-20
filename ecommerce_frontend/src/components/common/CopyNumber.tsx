import {useState} from 'react'
import toast from 'react-hot-toast'
import type {CopyNumberProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'

// copies the tracking number so the shopper can paste it on the courier's page
export function CopyNumber({number} : CopyNumberProps){
    const [isCopied , setCopied] = useState<boolean>(false);

    async function handleCopy(){
        try{
            await navigator.clipboard.writeText(number);
            setCopied(true);
            toast.success('Tracking number copied');
        }
        catch{
            toast.error('Unable to copy the number , select it and copy it');
        }
    }

    return(
        <Button onClick={handleCopy} title="Copy the tracking number" icon={isCopied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} label={isCopied ? 'Copied' : 'Copy number'} variant="btn-outline btn-outline-sm" className="gap-[6px]"></Button>
    )
}
