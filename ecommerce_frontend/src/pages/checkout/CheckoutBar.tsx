import {createPortal} from 'react-dom'
import type {CheckoutBarProps} from '../../interfaces/types.ts'
import {wholeRupees} from '../../utils/rupees.ts'

// the total sits beside the step's buttons on desktop
// on tablets and phones a copy is pinned to the bottom of the screen on every step , it goes to body because aos leaves a transform on the step , and a transform would hold a fixed bar inside it
export function CheckoutBar({total , children} : CheckoutBarProps){
    const content = (
        <>
            <div className="flex flex-col gap-[2px]">
                <p className="text-muted-sm">Total</p>
                <p className="label">{total===null ? 'loading...' : `₹ ${wholeRupees(total)}`}</p>
            </div>
            <div className="flex gap-[12px]">{children}</div>
        </>
    )

    return(
        <>
            <div className="checkout-bar">{content}</div>
            {createPortal(<div className="checkout-bar-fixed">{content}</div> , document.body)}
        </>
    )
}
