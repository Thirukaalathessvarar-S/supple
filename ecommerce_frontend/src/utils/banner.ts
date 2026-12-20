import type {Banner} from '../interfaces/types.ts'

// a banner from the old layout has no top or middle image , the home page skips it
export function isLiveBanner(banner:Banner){
    return Boolean(banner.topImage && banner.midImage);
}

// switched on and inside its dates today , the home page shows only these
export function isShownToday(banner:Banner){
    const today = new Date().toLocaleDateString('en-CA');
    return banner.isActive!==false && (!banner.startsAt || banner.startsAt <= today) && (!banner.endsAt || banner.endsAt >= today);
}

// what the admin list says about a banner
export function bannerStatus(banner:Banner){
    const today = new Date().toLocaleDateString('en-CA');
    if(banner.isActive===false){
        return 'Off';
    }
    if(banner.startsAt && banner.startsAt > today){
        return 'Scheduled';
    }
    if(banner.endsAt && banner.endsAt < today){
        return 'Ended';
    }
    return 'Showing';
}

export function bannerHeadline(banner:Banner){
    return [banner.line1 , banner.line2 , banner.line3 , banner.line4].filter(Boolean).join(' ') || 'Old banner , edit it to show it';
}
