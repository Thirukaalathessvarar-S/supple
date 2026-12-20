import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import type {NeedHelpProps} from '../../interfaces/types.ts'
import {orderLabel} from '../../utils/orderLabel.ts'

// help with one order , by whatsapp , a call or an email , from the store contact in settings , hidden when none is set
export function NeedHelp({order} : NeedHelpProps){
    const {contactPhone , contactEmail} = useSelector((state:RootState)=>state.setting);
    const message = `Hi , I need help with my Supple order #${orderLabel(order)}`;

    if(contactPhone==='' && contactEmail===''){
        return null;
    }

    return(
        <div className="flex flex-wrap items-center gap-[10px] py-[12px] px-[14px] rounded-[10px] bg-[var(--bg-soft)]">
            <p className="label mr-auto">Need help with this order?</p>
            {contactPhone!=='' && <a href={`https://wa.me/91${contactPhone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn-outline btn-outline-sm gap-[8px]"><i className="fa-brands fa-whatsapp"></i>WhatsApp</a>}
            {contactPhone!=='' && <a href={`tel:+91${contactPhone}`} className="btn-outline btn-outline-sm gap-[8px]"><i className="fa-solid fa-phone"></i>Call</a>}
            {contactEmail!=='' && <a href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Order #${orderLabel(order)}`)}`} className="btn-outline btn-outline-sm gap-[8px]"><i className="fa-solid fa-envelope"></i>Email</a>}
        </div>
    )
}
