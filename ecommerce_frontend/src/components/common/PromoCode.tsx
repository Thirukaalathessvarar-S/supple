import {useState , useEffect} from 'react'
import {useSelector , useDispatch} from 'react-redux'
import type {RootState , AppDispatch} from '../../store/store.ts'
import {checkPromo} from '../../store/asyncThunk/orderThunk.ts'
import {clearPromo , clearPromoError} from '../../store/slice/order/orderSlice.ts'
import type {PromoCheckBody , PromoCodeProps} from '../../interfaces/types.ts'
import {Button} from './Button.tsx'
import {Input} from './Input.tsx'

// one promo box for the cart and the checkout , the code is checked against the items it gets
export function PromoCode({items , isBuyNow = false , variant = ''} : PromoCodeProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const {promo:usePromo , promoStatus , promoError:promoServerError} = useSelector((state:RootState)=>state.order);
    const [promoInput , setPromoInput] = useState<string>('');
    const [promoRequired , setPromoRequired] = useState<string>('');
    const promoError = promoRequired || promoServerError;
    const isChecking = promoStatus==='saving';

    // an old refusal from the other page is not shown here
    useEffect(()=>{
        dispatch(clearPromoError());
    },[])

    // a kept code is checked again when the box opens and when the items change , a refused one is dropped with a toast
    useEffect(()=>{
        if(usePromo && items.length > 0){
            dispatch(checkPromo({body:promoBody(usePromo.code) , token:auth.accessToken ?? '' , isRecheck:true}));
        }
    },[items])

    // buy now sends the one product , the cart and a cart checkout send the items
    function promoBody(code:string){
        const body:PromoCheckBody = {code};
        if(isBuyNow){
            body.buyNow = {productId:items[0].productId , quantity:items[0].quantity};
        }
        else{
            body.items = items.map((row)=>({productId:row.productId , quantity:row.quantity}));
        }
        return body;
    }

    async function handleApplyPromo(){
        const code = promoInput.trim().toUpperCase();
        if(code===''){
            dispatch(clearPromoError());
            setPromoRequired('Promo code is required');
            return;
        }
        setPromoRequired('');
        try{
            await dispatch(checkPromo({body:promoBody(code) , token:auth.accessToken ?? ''})).unwrap();
            setPromoInput('');
        }
        catch{
            // the refusal is shown under the box from the slice
        }
    }

    function handleRemovePromo(){
        dispatch(clearPromo());
        setPromoRequired('');
    }

    return(
        <div className={`promo-box ${variant}`}>
            <p className="cart-coupon-title"><i className="bi bi-ticket-perforated"></i>Promo code</p>

            {usePromo ?
                <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex-1 flex flex-col gap-[2px]">
                        <p className="cart-item-title"><i className="fa-solid fa-circle-check green-text"></i> Code {usePromo.code} applied</p>
                        {usePromo.description!=='' && <p className="text-muted-sm">{usePromo.description}</p>}
                    </div>
                    <Button onClick={handleRemovePromo} label="Remove" variant="green-text" className="shrink-0 cursor-pointer"></Button>
                </div>
                : <div>
                    <div className="flex items-stretch gap-[8px]">
                        <div className="flex-1">
                            <Input id="promo-code" variant="input-coupon" value={promoInput} maxLength={20} placeholder="Enter promo code" autoComplete="off" onChange={(field)=>{setPromoInput(field.value.toUpperCase());setPromoRequired('');dispatch(clearPromoError())}}></Input>
                        </div>
                        <Button onClick={handleApplyPromo} isDisabled={isChecking} title={isChecking ? 'Checking...' : 'Apply'} icon={isChecking ? 'fa-solid fa-spinner fa-spin' : 'bi bi-arrow-right'} variant="coupon-btn" className="shrink-0"></Button>
                    </div>
                    {promoError!=='' && <p className="red-text mt-[4px]">{promoError}</p>}
                </div>
            }
        </div>
    )
}
