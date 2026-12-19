import type {BannerImageProp} from '../interfaces/types.ts'

// aos only knows delays in steps of 50ms
export const letterStep = 50;
export const letterDuration = 800;
// the hero animations wait for the top of the banner , not their own spot , so the low lines play without a scroll
export const heroAnchor = '#banner';

export const bannerImageProps: BannerImageProp[] = [
    {slot:'topImage' , alt:'topImageAlt' , label:'Top image' , note:'Required , PNG or JPEG , up to 2 MB. Sits next to the first headline line' , isRequired:true},
    {slot:'midImage' , alt:'midImageAlt' , label:'Middle image' , note:'Required , PNG or JPEG , up to 2 MB. Sits left of the last two headline lines' , isRequired:true},
    {slot:'boxImage' , alt:'boxImageAlt' , label:'Box image' , note:'Optional , PNG or JPEG , up to 2 MB. Without one the box and its line are hidden' , isRequired:false},
];
