import {createAsyncThunk} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import {getLatestReviews , getReviews , postReview , putReviewStatus , putReviewsStatus , uploadImage} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {CLOUDINARY_REVIEW_FOLDER} from '../../helpers/url_helper.ts'
import type {AdminReview , LatestReview , SendReviewQuery , ReviewStatusQuery , ReviewsStatusQuery} from '../../interfaces/types.ts'

export const fetchReviews = createAsyncThunk<AdminReview[] , string , {rejectValue:string}>('review/fetchReviews' , async (token , {rejectWithValue})=>{
    try{
        const data = await getReviews(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'reviews could not load'));
    }
})

export const fetchLatestReviews = createAsyncThunk<LatestReview[] , void , {rejectValue:string}>('review/fetchLatestReviews' , async (_ , {rejectWithValue})=>{
    try{
        const data = await getLatestReviews();
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'reviews could not load'));
    }
})

// the server takes the name and email from the signed in account , a new review waits for the admin
// the photos go up first , a failed upload stops the review so nothing is sent half done
export const sendReview = createAsyncThunk<void , SendReviewQuery , {rejectValue:string}>('review/sendReview' , async (query , {rejectWithValue})=>{
    let uploaded: string[] = [];
    if(query.files.length > 0){
        try{
            uploaded = await Promise.all(query.files.map((file)=>uploadImage(file , CLOUDINARY_REVIEW_FOLDER)));
        }
        catch{
            toast.error('photo upload failed , try again');
            return rejectWithValue('photo upload failed , try again');
        }
    }
    try{
        await toast.promise(postReview({...query.body , images:uploaded} , query.token) , {loading:'sending review' , success:'feedback sent' , error:'could not send review'});
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not send review'));
    }
})

// the list is loaded again , so the pending count follows
export const setReviewStatus = createAsyncThunk<void , ReviewStatusQuery , {rejectValue:string}>('review/setReviewStatus' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await putReviewStatus(query.id , {status:query.status} , query.token);
        toast.success(query.status==='approved' ? 'review approved' : 'review rejected');
        dispatch(fetchReviews(query.token));
    }
    catch(err){
        toast.error('could not update , your admin sign in may have expired');
        return rejectWithValue(errorMessage(err , 'could not update , your admin sign in may have expired'));
    }
})

// the picked rows in one request , the list loads again so every row shows its new status
export const setReviewsStatus = createAsyncThunk<void , ReviewsStatusQuery , {rejectValue:string}>('review/setReviewsStatus' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await putReviewsStatus({ids:query.ids , status:query.status} , query.token);
        toast.success(`${query.ids.length} ${query.ids.length===1 ? 'review' : 'reviews'} ${query.status==='approved' ? 'approved' : 'rejected'}`);
        dispatch(fetchReviews(query.token));
    }
    catch(err){
        const message = errorMessage(err , 'could not update , your admin sign in may have expired');
        toast.error(message);
        return rejectWithValue(message);
    }
})
