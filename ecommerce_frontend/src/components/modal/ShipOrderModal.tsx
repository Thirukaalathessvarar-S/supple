import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import * as yup from 'yup'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {setOrderStatus} from '../../store/asyncThunk/adminOrderThunk.ts'
import {shipSchema} from '../../validation/orderStatusSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {ShipOrderModalProps , ShipErrors , ShipField} from '../../interfaces/types.ts'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import {orderLabel} from '../../utils/orderLabel.ts'

// the courier and tracking number are optional , the shopper sees them on their order page
export function ShipOrderModal({order , onClose} : ShipOrderModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.adminAuth);
    const savingId = useSelector((state:RootState)=>state.adminOrder.savingId);
    const [errors , setErrors] = useState<ShipErrors>({});

    function clearError(field:ShipField){
        setErrors(prev => ({ ...prev, [field]: '' }));
    }

    async function handleShip(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        const data = Object.fromEntries(form);
        let values = {courier:'' , trackingNumber:''};
        try{
            const checked = await shipSchema.validate(data , {abortEarly:false});
            values = {courier:checked.courier ?? '' , trackingNumber:checked.trackingNumber ?? ''};
            setErrors({});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            throw err;
        }
        try{
            await dispatch(setOrderStatus({id:order._id , status:'shipped' , courier:values.courier , trackingNumber:values.trackingNumber , token:auth.accessToken ?? ''})).unwrap();
            onClose();
        }
        catch{
            // the thunk already showed the reason
        }
    }

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <form onSubmit={(event)=>{event.preventDefault();handleShip(event.currentTarget)}} noValidate className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className="fa-solid fa-truck fa-fw"></i></span>
                        <h3>Mark as shipped?</h3>
                        <p className="text-muted-sm">Order #{orderLabel(order)} will be marked as shipped and the shopper gets an email.</p>
                        <div className="w-[100%] flex flex-wrap justify-between gap-y-[16px] text-left">
                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Courier" labelVariant="label" name="courier" maxLength={40} placeholder="delhivery" error={errors.courier} onChange={()=>clearError('courier')}></Input>
                            </div>
                            <div className="w-[48%] max-sm:w-[100%]">
                                <Input label="Tracking number" labelVariant="label" name="trackingNumber" maxLength={40} placeholder="awb number" error={errors.trackingNumber} onChange={()=>clearError('trackingNumber')}></Input>
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" label="Yes, mark shipped" isDisabled={savingId===order._id} className="disabled:opacity-40"></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
