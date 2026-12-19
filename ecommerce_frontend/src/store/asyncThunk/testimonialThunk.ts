import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getLatestTestimonial , getTestimonials , getTestimonialEligibility , postTestimonial , putTestimonialPromptOff , putTestimonialStatus} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {AdminTestimonial , TestimonialStatusQuery , TestimonialQuery , TestimonialEligibility} from '../../interfaces/types.ts'

// the home page testimonials , a failed load keeps the section empty , no toast
export const fetchLatestTestimonial = createAsyncThunk<AdminTestimonial[] , void , {rejectValue:string}>('testimonial/fetchLatestTestimonial' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getLatestTestimonial();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'testimonial could not load'));
    }
})

// the admin page reads every testimonial , whatever its status
export const fetchTestimonials = createAsyncThunk<AdminTestimonial[] , string , {rejectValue:string}>('testimonial/fetchTestimonials' , async (token , {rejectWithValue})=>{
    try{
        const data = await getTestimonials(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'testimonials could not load'));
    }
})

export const setTestimonialStatus = createAsyncThunk<void , TestimonialStatusQuery , {rejectValue:string}>('testimonial/setTestimonialStatus' , async (query , {rejectWithValue})=>{
    try{
        await putTestimonialStatus(query.id , {status:query.status} , query.token);
        toast.success(query.status==='approved' ? 'testimonial approved' : 'testimonial rejected');
    }
    catch(err){
        toast.error('could not update , your admin sign in may have expired');
        return rejectWithValue(errorMessage(err , 'could not update , your admin sign in may have expired'));
    }
})

// the order page asks first , the testimonial window opens only when the shopper may post
export const fetchTestimonialEligibility = createAsyncThunk<TestimonialEligibility , string , {rejectValue:string}>('testimonial/fetchTestimonialEligibility' , async (token , {rejectWithValue})=>{
    try{
        const data = await getTestimonialEligibility(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not check'));
    }
})

// a new testimonial waits for the admin , the window shows its own thank you
export const sendTestimonial = createAsyncThunk<void , TestimonialQuery , {rejectValue:string}>('testimonial/sendTestimonial' , async (query , {rejectWithValue})=>{
    try{
        await postTestimonial(query.body , query.token);
    }
    catch(err){
        const message = errorMessage(err , 'could not send your testimonial');
        toast.error(message);
        return rejectWithValue(message);
    }
})

// don't ask me again , saved on the account so every browser agrees
export const turnOffTestimonialPrompt = createAsyncThunk<void , string , {rejectValue:string}>('testimonial/turnOffTestimonialPrompt' , async (token , {rejectWithValue})=>{
    try{
        await putTestimonialPromptOff(token);
    }
    catch(err){
        const message = errorMessage(err , 'could not save your choice');
        toast.error(message);
        return rejectWithValue(message);
    }
})
