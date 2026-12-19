import * as yup from 'yup'
import { bannerFields, bannerBody } from './bannerFields.js'

// the form always sends the whole banner , so an update checks the same fields as a create
export const updateBannerSchema = yup.object(bannerFields).noUnknown()

export class updateBannerDto extends bannerBody {}
