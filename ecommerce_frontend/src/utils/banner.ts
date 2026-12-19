import type {Banner} from '../interfaces/types.ts'

// a banner from the old layout has no top or middle image , the home page skips it
export function isLiveBanner(banner:Banner){
    return Boolean(banner.topImage && banner.midImage);
}

export function bannerHeadline(banner:Banner){
    return [banner.line1 , banner.line2 , banner.line3 , banner.line4].filter(Boolean).join(' ') || 'Old banner , edit it to show it';
}
