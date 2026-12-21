import {useState} from 'react'
import type {ProductThumbProps} from '../../interfaces/types.ts'

// a missing or broken picture shows a plain tile of the same size , so one bad link can not stretch a row
export function ProductThumb({src , alt , className} : ProductThumbProps){
    // the link that failed , so a new picture for the same row is tried again
    const [brokenSrc , setBrokenSrc] = useState<string>('');

    if(!src || brokenSrc===src){
        return(
            <span title="No picture" className={`img-placeholder ${className}`}><i className="fa-regular fa-image"></i></span>
        )
    }
    return(
        <img src={src} alt={alt} onError={()=>setBrokenSrc(src)} className={className}></img>
    )
}
