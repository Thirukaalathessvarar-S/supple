import {useEffect} from 'react'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {bannerHeadline , isLiveBanner , bannerStatus} from '../../utils/banner.ts'
import {bannerImageProps} from '../../constants/heroBanner.ts'
import type {BannerViewProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

function formatDate(date:string | undefined){
    return date ? new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'}) : '-';
}

export function BannerView({banner , onClose} : BannerViewProps){
    useScrollLock();

    // escape closes the panel like a click outside it
    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape'){
                onClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    },[])

    return(
        <>
            <div onClick={onClose} className="drawer-overlay">
                <aside onClick={(event)=>event.stopPropagation()} className="drawer">
                    <div className="card-head">
                        <div className="flex flex-col gap-[4px] min-w-0">
                            <h3 className="panel-title truncate">{bannerHeadline(banner)}</h3>
                            <p className="text-muted-sm">{isLiveBanner(banner) ? 'Banner details' : 'Old layout , hidden on the home page until it is edited'}</p>
                        </div>
                        <div className="flex shrink-0">
                            <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[24px] py-[16px] px-[24px] max-sm:px-[16px]">
                        <div className="flex flex-col gap-[8px]">
                            <p className="eyebrow muted-color">Images</p>
                            <div className="flex gap-[12px]">
                                {bannerImageProps.map((prop)=>(
                                    <div key={prop.slot} className="w-[31%] flex flex-col items-center gap-[8px] p-[12px] rounded-[16px] bg-[var(--tint)]">
                                        {banner[prop.slot] ?
                                            <img src={banner[prop.slot]} alt={banner[prop.alt]} className="max-h-[100px] max-w-[100%] object-contain"></img>
                                            : <p className="text-muted-sm py-[32px]">No image</p>
                                        }
                                        <p className="small-text muted-soft">{prop.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-[8px]">
                            <p className="eyebrow muted-color">Details</p>
                            {[
                                {label:'Status' , value:bannerStatus(banner)},
                                {label:'Shop now opens' , value:banner.link || '/#product-listing'},
                                {label:'Show from' , value:banner.startsAt ?? ''},
                                {label:'Show until' , value:banner.endsAt ?? ''},
                                {label:'Small heading' , value:banner.eyebrow},
                                {label:'Paragraph' , value:banner.description},
                                {label:'Tagline' , value:banner.tagline},
                                {label:'Top image alt' , value:banner.topImageAlt},
                                {label:'Middle image alt' , value:banner.midImageAlt},
                                {label:'Box image alt' , value:banner.boxImageAlt},
                                {label:'Added' , value:formatDate(banner.createdAt)},
                                {label:'Updated' , value:formatDate(banner.updatedAt)},
                            ].map((row)=>(
                                <div key={row.label} className="flex justify-between gap-[12px]">
                                    <p className="text-muted-sm">{row.label}</p>
                                    <p className="label text-right min-w-0 break-words">{row.value || '-'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </>
    )
}
