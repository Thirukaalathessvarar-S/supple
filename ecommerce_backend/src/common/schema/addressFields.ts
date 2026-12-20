import * as yup from 'yup';
import { indianStates } from '../utils/indianStates.js';

// one set of address rules , an order's address and a saved address are checked the same way
export const addressFields = {
    // who receives it , empty means the account name
    name: yup.string().trim().max(50).default(''),
    phone: yup.string().required().matches(/^[6-9]\d{9}$/, 'phone must be a valid 10 digit number'),
    address: yup.string().trim().required().min(10).max(250),
    landmark: yup.string().trim().max(100).default(''),
    city: yup.string().trim().required().min(2).max(50).matches(/^[a-zA-Z .-]+$/, 'city can contain only letters, spaces, dots and dashes'),
    state: yup.string().required().oneOf(indianStates, 'state must be an Indian state or union territory'),
    pincode: yup.string().required().matches(/^[1-9]\d{5}$/, 'pincode must be 6 digits and not start with 0'),
};

export const addressLabels = ['home', 'work', 'other'];
