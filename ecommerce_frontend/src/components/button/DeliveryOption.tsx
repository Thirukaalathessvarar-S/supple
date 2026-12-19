import {Button} from '../common/Button.tsx'

export function DeliveryOption(){


    return(
        <div className="flex flex-col items-start min-w-0 gap-[16px] max-md:gap-[12px]">
            <div className="flex items-center gap-[10px]">
                <h3 className="uppercase text-[color:var(--dark-softer)]">Delivery Options</h3>
                <i className="fa-solid fa-truck text-[color:var(--dark-softer)]"></i>
            </div>

            <div className="flex flex-col self-stretch gap-[12px] max-md:gap-[8px]">
                <div className="flex items-center gap-[12px] self-stretch max-w-[312px] p-[4px_16px] max-sm:p-[4px_12px] rounded-[10px] border-[1px] border-solid border-(color:--line) bg-(color:--surface)">
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter pincode"
                        className="flex-1 min-w-0 py-[8px] bg-transparent text-[length:var(--input-size)] leading-[calc(var(--input-size)+4px)] text-[color:var(--ink)] placeholder:text-[color:var(--muted-soft)]"
                    ></input>
                    <Button label="Check" variant="check-btn"></Button>
                </div>
                <p className="text-muted-sm max-w-[560px] whitespace-pre-line">{`Please enter PIN code to check delivery time &\n Pay on Delivery Availability`}</p>
            </div>

            <div className="w-[70%] flex flex-col self-stretch gap-[12px] mt-[10px]">
                <p className="text-[length:var(--input-size)] leading-[calc(var(--input-size)+4px)] font-medium text-[color:var(--dark-softer)]">Pay on delivery might be available</p>
                
            </div>
        </div>
    )
}
