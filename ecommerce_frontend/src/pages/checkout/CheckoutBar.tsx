import type {CheckoutBarProps} from '../../interfaces/types.ts'
import {wholeRupees} from '../../utils/rupees.ts'

// the total sits beside the step's buttons , on tablets and phones the row stays at the bottom of the screen
export function CheckoutBar({total , children} : CheckoutBarProps){
    return(
        <div className="checkout-bar">
            <div className="flex flex-col gap-[2px]">
                <p className="text-muted-sm">Total</p>
                <p className="label">{total===null ? 'loading...' : `₹ ${wholeRupees(total)}`}</p>
            </div>
            <div className="flex gap-[12px]">{children}</div>
        </div>
    )
}
