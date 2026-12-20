import type {BannerPreviewProps} from '../../interfaces/types.ts'

// a small still copy of the home hero , it follows the form as the admin types , nothing here moves or links
export function BannerPreview({draft , previews} : BannerPreviewProps){
    const lines = [draft.line1 , draft.line2 , draft.line3 , draft.line4].filter((line)=>line.trim()!=='');

    return(
        <div className="banner-preview">
            <div className="w-[58%] flex flex-col gap-[8px]">
                <p className="red-text">{draft.eyebrow || 'Small heading'}</p>
                <p className="banner-preview-title">{lines.length > 0 ? lines.join(' ') : 'Headline'}</p>
                <p className="text-muted-sm line-clamp-2">{draft.description || 'Paragraph'}</p>
                <p className="small-text muted-soft">{draft.tagline || 'Tagline'}</p>
                <span className="tag self-start">Shop now</span>
            </div>
            <div className="w-[38%] flex flex-wrap justify-center items-center gap-[8px]">
                {previews.topImage!=='' && <img src={previews.topImage} alt="Top image preview" className="w-[44%] object-contain"></img>}
                {previews.midImage!=='' && <img src={previews.midImage} alt="Middle image preview" className="w-[44%] object-contain"></img>}
                {previews.boxImage!=='' && <img src={previews.boxImage} alt="Box image preview" className="w-[44%] object-contain"></img>}
                {previews.topImage==='' && previews.midImage==='' && <p className="small-text muted-soft">No images yet</p>}
            </div>
        </div>
    )
}
