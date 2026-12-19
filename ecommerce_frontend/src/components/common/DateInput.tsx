import DatePicker from 'react-datepicker'
import type {DateInputProps} from '../../interfaces/types.ts'

// a date field with a calendar , the only place the date picker library is used
// a day field holds yyyy-mm-dd , a month and year field (card expiry) holds MM/YY
export function DateInput({label , name , value , isRequired , isMonthYear , icon , error , onChange} : DateInputProps){
    const pickedDay = value==='' ? null : isMonthYear ? new Date(2000 + Number(value.slice(3)) , Number(value.slice(0 , 2)) - 1 , 1) : new Date(`${value}T00:00:00`);

    function handlePick(day:Date | null){
        if(!day){
            onChange('');
        }
        else if(isMonthYear){
            onChange(`${String(day.getMonth() + 1).padStart(2 , '0')}/${String(day.getFullYear()).slice(2)}`);
        }
        else{
            onChange(day.toLocaleDateString('en-CA'));
        }
    }

    return(
        <div>
            <label htmlFor={name} className="block eyebrow">{label}{isRequired && <> <span className="red-text">*</span></>}</label>
            <div className="relative mt-[8px]">
                {icon && <i className={`fa-solid ${icon} absolute left-[14px] top-1/2 -translate-y-1/2 text-[var(--muted-soft)] pointer-events-none z-[1]`}></i>}
                <DatePicker id={name} name={name} selected={pickedDay} onChange={handlePick} dateFormat={isMonthYear ? 'MM/yy' : 'yyyy-MM-dd'} placeholderText={isMonthYear ? 'MM/YY' : 'yyyy-mm-dd'} showMonthYearPicker={isMonthYear} minDate={isMonthYear ? new Date() : undefined} autoComplete="off" showPopperArrow={false} className={`input ${icon ? 'input-icon' : ''}`} wrapperClassName="date-field-wrapper"></DatePicker>
            </div>
            {error && <p className="red-text">{error}</p>}
        </div>
    )
}
