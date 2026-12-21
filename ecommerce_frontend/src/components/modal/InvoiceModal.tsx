import {useEffect} from 'react'
import {createPortal} from 'react-dom'
import {useSelector , useDispatch} from 'react-redux'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import {fetchSetting} from '../../store/asyncThunk/settingThunk.ts'
import type {RootState , AppDispatch} from '../../store/store.ts'
import type {InvoiceModalProps} from '../../interfaces/types.ts'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import {orderLabel} from '../../utils/orderLabel.ts'
import {wholeRupees} from '../../utils/rupees.ts'
import {Button} from '../common/Button.tsx'

function showDate(date:string){
    return new Date(date).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'});
}

// the invoice for the shopper or the packing slip for the parcel , printed or saved as a pdf from the browser's print window
export function InvoiceModal({order , kind , onClose} : InvoiceModalProps){
    useScrollLock();
    const dispatch = useDispatch<AppDispatch>();
    const {contactPhone , contactEmail , contactAddress} = useSelector((state:RootState)=>state.setting);
    const isInvoice = kind==='invoice';
    const subtotal = order.subtotal ?? order.items.reduce((sum , item)=>sum + item.price * item.quantity , 0);
    const count = order.items.reduce((sum , item)=>sum + item.quantity , 0);

    // the store's own address and contact go on the sheet
    useEffect(()=>{
        dispatch(fetchSetting());
    },[])

    // escape closes it like the other dialogs
    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape'){
                onClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    },[])

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <div className="card modal-scroll my-auto w-[100%] max-w-[720px] flex flex-col text-[var(--ink)]">
                        <div className="card-head print-hide">
                            <h3 className="panel-title">{isInvoice ? 'Invoice' : 'Packing slip'}</h3>
                            <div className="flex items-center gap-[8px]">
                                <Button onClick={()=>window.print()} icon="fa-solid fa-print" label="Print or save as PDF" className="gap-[8px]"></Button>
                                <Button onClick={onClose} title="Close" icon="fa-solid fa-xmark" variant="btn-icon"></Button>
                            </div>
                        </div>

                        <div className="print-sheet flex flex-col gap-[24px] p-[32px] max-sm:p-[16px]">
                            <div className="flex justify-between items-start gap-[16px] max-sm:flex-col">
                                <div className="flex flex-col gap-[4px]">
                                    <p className="panel-title">Supple</p>
                                    {contactAddress!=='' && <p className="text-muted-sm">{contactAddress}</p>}
                                    {contactPhone!=='' && <p className="text-muted-sm">+91 {contactPhone}</p>}
                                    {contactEmail!=='' && <p className="text-muted-sm">{contactEmail}</p>}
                                </div>
                                <div className="flex flex-col gap-[4px] items-end max-sm:items-start">
                                    <p className="label">{isInvoice ? 'Invoice' : 'Packing slip'} #{orderLabel(order)}</p>
                                    <p className="text-muted-sm">Order date : {showDate(order.createdAt)}</p>
                                    {isInvoice && <p className="text-muted-sm">Payment : {paymentOptions.find((option)=>option.value===order.paymentMethod)?.label ?? 'Not recorded'}</p>}
                                    {!isInvoice && <p className="text-muted-sm">{count} {count===1 ? 'piece' : 'pieces'} in this parcel</p>}
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <div className="flex gap-[12px] py-[10px] eyebrow muted-color border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                    <span className="flex-1">Item</span>
                                    <span className="w-[12%] text-right">Qty</span>
                                    {isInvoice ? <><span className="w-[18%] text-right">Price</span><span className="w-[18%] text-right">Amount</span></> : <span className="w-[14%] text-right">Packed</span>}
                                </div>
                                {order.items.map((item)=>(
                                    <div key={item.product} className="flex items-center gap-[12px] py-[10px] border-solid border-[0px_0px_1px_0px] border-[var(--line)]">
                                        <span className="flex-1 label break-words">{item.title}</span>
                                        <span className="w-[12%] text-right label">{item.quantity}</span>
                                        {isInvoice ? <><span className="w-[18%] text-right text-muted-sm">₹ {wholeRupees(item.price)}</span><span className="w-[18%] text-right label">₹ {wholeRupees(item.price * item.quantity)}</span></> : <span className="w-[14%] flex justify-end"><span className="print-box"></span></span>}
                                    </div>
                                ))}
                            </div>

                            {/* the address and the totals sit side by side , no empty half */}
                            <div className="flex justify-between items-start gap-[16px] max-sm:flex-col">
                                <div className="flex flex-col gap-[4px] w-[48%] max-sm:w-[100%] p-[16px] rounded-[12px] bg-[var(--bg-soft)]">
                                    <p className="eyebrow muted-color">{isInvoice ? 'Billed and shipped to' : 'Ship to'}</p>
                                    <p className="label">{order.address.name}</p>
                                    <p className="text-muted-sm">{order.address.address}{order.address.landmark ? ` , ${order.address.landmark}` : ''}</p>
                                    <p className="text-muted-sm">{order.address.city}{order.address.state ? ` , ${order.address.state}` : ''} {order.address.pincode}</p>
                                    <p className="text-muted-sm">Phone : +91 {order.address.phone}</p>
                                </div>
                                {isInvoice &&
                                    <div className="flex flex-col gap-[8px] w-[48%] max-sm:w-[100%]">
                                        <div className="flex justify-between gap-[16px]"><span className="text-muted-sm">Items</span><span className="label">₹ {wholeRupees(subtotal)}</span></div>
                                        {(order.discount ?? 0) > 0 && <div className="flex justify-between gap-[16px]"><span className="text-muted-sm">Promo {order.promoCode}</span><span className="label">− ₹ {wholeRupees(order.discount ?? 0)}</span></div>}
                                        {(order.pointsDiscount ?? 0) > 0 && <div className="flex justify-between gap-[16px]"><span className="text-muted-sm">Points used</span><span className="label">− ₹ {wholeRupees(order.pointsDiscount ?? 0)}</span></div>}
                                        <div className="flex justify-between gap-[16px]"><span className="text-muted-sm">Delivery</span><span className="label">{(order.deliveryFee ?? 0) > 0 ? `₹ ${wholeRupees(order.deliveryFee ?? 0)}` : 'Free'}</span></div>
                                        <div className="flex justify-between gap-[16px] pt-[8px] border-solid border-[1px_0px_0px_0px] border-[var(--line)]"><span className="label">Total</span><span className="price">₹ {wholeRupees(order.total)}</span></div>
                                        <p className="small-text muted-soft">Prices include all taxes.</p>
                                    </div>
                                }
                                {!isInvoice && <p className="small-text muted-soft w-[48%] max-sm:w-[100%]">Tick each item as it goes in the box. No prices are shown on this slip.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            , document.body)}
        </>
    )
}
