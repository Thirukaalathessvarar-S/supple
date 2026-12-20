import type {BannerPreviewProps} from '../../interfaces/types.ts'

// a small still copy of the home hero , it follows the form as the admin types , nothing here moves or links
export function BannerPreview({draft , previews} : BannerPreviewProps){
    const lines = [draft.line1 , draft.line2 , draft.line3 , draft.line4].filter((line)=>line.trim()!=='');
    const images = [previews.topImage , previews.midImage , previews.boxImage].filter((image)=>image!=='');

    return(
        <div className="banner-preview">
            <div className="w-[64%] flex flex-col gap-[4px]">
                <p className="red-text truncate">{draft.eyebrow || 'Small heading'}</p>
                <p className="banner-preview-title">{lines.length > 0 ? lines.join(' ') : 'Headline'}</p>
                <p className="small-text muted-soft truncate">{draft.description || 'Paragraph'} · {draft.tagline || 'Tagline'}</p>
            </div>
            <div className="w-[32%] flex justify-end items-center gap-[6px]">
                {images.map((image , index)=>(
                    <img key={index} src={image} alt={`Banner image ${index + 1} preview`} className="w-[30%] aspect-square object-contain"></img>
                ))}
                {images.length===0 && <p className="small-text muted-soft">No images yet</p>}
                <span className="tag shrink-0">Shop now</span>
            </div>
        </div>
    )
}
