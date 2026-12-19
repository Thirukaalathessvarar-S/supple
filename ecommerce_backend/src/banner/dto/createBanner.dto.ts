import * as yup from 'yup'
import { bannerFields, bannerBody } from './bannerFields.js'

export const createBannerSchema = yup.object(bannerFields).noUnknown()

export class createBannerDto extends bannerBody {}
