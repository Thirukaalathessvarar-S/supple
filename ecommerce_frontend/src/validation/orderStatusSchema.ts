import * as yup from 'yup'
import {optionalText} from './rules.ts'

// both are optional , the shopper sees them on their order once it ships
export const shipSchema = yup.object({
    courier:optionalText('Courier' , 40),
    trackingNumber:optionalText('Tracking number' , 40),
})
