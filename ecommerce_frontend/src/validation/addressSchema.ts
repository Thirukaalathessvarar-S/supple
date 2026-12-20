import * as yup from 'yup'
import {indianStates} from '../constants/indianStates.ts'
import {textRule , optionalText , phoneRule , pincodeRule} from './rules.ts'

// checkout and the saved address form both use this , so they always check an address the same way
export const addressSchema = yup.object({
    name:textRule('Full name' , 3 , 50),
    phone:phoneRule('Phone number'),
    city:textRule('City / Town' , 2 , 50).matches(/^[a-zA-Z .-]+$/ , 'City / Town can contain only letters, spaces, dots and dashes'),
    state:yup.string().required('State is required').oneOf(indianStates , 'State must be an Indian state or union territory'),
    pincode:pincodeRule('Pin code'),
    address:textRule('Address' , 10 , 250),
    landmark:optionalText('Landmark' , 100)
})

// a saved address also has a label
export const savedAddressSchema = addressSchema.shape({
    label:yup.string().oneOf(['home' , 'work' , 'other'] , 'Label must be home, work or other')
})
