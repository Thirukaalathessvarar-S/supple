import {useState} from 'react'
import {paymentOptions} from '../../constants/paymentOptions.ts'
import type {PaymentMethodsProps} from '../../interfaces/types.ts'
import {Input} from '../../components/common/Input.tsx'
import {DateInput} from '../../components/common/DateInput.tsx'
import {wholeRupees} from '../../utils/rupees.ts'
import {ChoiceInput} from '../../components/button/ChoiceInput.tsx'

// the method radios , then the boxes of the picked method
export function PaymentMethods({useMethod , onMethod , cardErrors , onCardChange , upiError , onUpiChange , total , codLimit} : PaymentMethodsProps){
    const [useExpiry , setExpiry] = useState<string>('');

    return(
        <>
            <div onChange={(event)=>onMethod((event.target as HTMLInputElement).value)} className="flex flex-col gap-[12px] mb-[24px]">
                {paymentOptions.map((option)=>{
                    // cash is off above the admin's limit , it says why
                    const isOff = option.value==='cod' && codLimit > 0 && total > codLimit;
                    return(
                    <label key={option.value} className={`group flex items-center gap-[16px] max-sm:gap-[12px] bg-(color:--surface) border-solid border-[1px] border-(color:--line) has-[:checked]:border-(color:--ink) py-[14px] px-[20px] max-sm:py-[12px] max-sm:px-[16px] rounded-[24px] ${isOff ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}>
                        <ChoiceInput type="radio" name="paymentMethod" value={option.value} checked={option.value===useMethod} isDisabled={isOff} className="sr-only"></ChoiceInput>
                        <div className="min-w-[20px] shrink-0 aspect-square rounded-full border-solid border-[1px] border-(color:--ink) flex justify-center items-center">
                            <div className="hidden group-has-[:checked]:block min-w-[10px] aspect-square bg-(color:--ink) rounded-full"></div>
                        </div>
                        <i className={`fa-solid ${option.icon} min-w-[20px] shrink-0 text-center text-[color:var(--ink)]`}></i>
                        <div className="flex flex-col gap-[2px] min-w-0">
                            <p className="label">{option.label}</p>
                            <p className="text-muted-sm">{isOff ? `Not available on orders above ₹ ${wholeRupees(codLimit)}` : option.hint}</p>
                        </div>
                    </label>
                    )
                })}
            </div>

            {/* card fields are hidden , not removed , so a switch back keeps what was typed */}
            <div className={useMethod==='card' ? 'block' : 'hidden'}>
                {/* a blank card , nothing looks filled in before the shopper types */}
                <div className="card-preview mb-[24px]">
                    <div className="flex justify-between items-center">
                        <i className="fa-solid fa-sim-card card-preview-chip"></i>
                        <i className="fa-solid fa-credit-card"></i>
                    </div>
                    <p className="card-preview-number">•••• •••• •••• ••••</p>
                    <div className="flex justify-between gap-[16px]">
                        <p className="small-text">CARDHOLDER NAME</p>
                        <p className="small-text">MM/YY</p>
                    </div>
                </div>

                <div className="flex flex-col gap-[16px] mb-[32px]">
                    <Input label="Cardholder name" name="cardholder" icon="fa-user" maxLength={50} placeholder="ravi kumar" isRequired={true} error={cardErrors.cardholder} onChange={()=>onCardChange('cardholder')}></Input>
                    <Input label="Card number" name="cardNumber" icon="fa-credit-card" maxLength={16} inputMode="numeric" placeholder="1234567812345678" isRequired={true} error={cardErrors.cardNumber} onChange={()=>onCardChange('cardNumber')}></Input>
                    <div className="flex gap-[16px]">
                        <div className="flex-1">
                            <DateInput label="Expiry date" name="expiry" value={useExpiry} isMonthYear={true} icon="fa-calendar" isRequired={true} error={cardErrors.expiry} onChange={(value)=>{setExpiry(value);onCardChange('expiry')}}></DateInput>
                        </div>
                        <div className="flex-1">
                            <Input label="CVV" name="cvv" icon="fa-lock" maxLength={3} inputMode="numeric" placeholder="123" isRequired={true} error={cardErrors.cvv} onChange={()=>onCardChange('cvv')}></Input>
                        </div>
                    </div>
                </div>
            </div>

            <div className={useMethod==='upi' ? 'flex flex-col gap-[16px] mb-[32px]' : 'hidden'}>
                <Input label="UPI ID" name="upi" icon="fa-at" maxLength={64} placeholder="ravi.kumar@okaxis" isRequired={true} error={upiError} onChange={onUpiChange}></Input>
                <p className="text-muted-sm">Approve the payment request in your UPI app after you click pay</p>
            </div>

            <div className={useMethod==='cod' ? 'flex flex-col gap-[4px] border-solid border-[1px] border-(color:--line) py-[16px] px-[20px] max-sm:px-[16px] rounded-[24px] mb-[32px]' : 'hidden'}>
                <p className="label">Pay ₹ {wholeRupees(total)} when your order arrives</p>
                <p className="text-muted-sm">Pay the delivery partner in cash or by UPI , keep the exact amount ready</p>
            </div>
        </>
    )
}
