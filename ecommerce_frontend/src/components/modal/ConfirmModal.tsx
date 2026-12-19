import {createPortal} from 'react-dom'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import type {ConfirmModalProps} from '../../interfaces/types.ts'
import {Button} from '../common/Button.tsx'

export function ConfirmModal({icon , title , text , label , variant = '' , action , onClose} : ConfirmModalProps){
    useScrollLock();

    function handleConfirm(){
        action();
        onClose();
    }

    // body is the parent , so an aos transform on the caller can not trap the fixed overlay
    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <form onSubmit={(event)=>{event.preventDefault();handleConfirm()}} className="card my-auto w-[100%] max-w-[440px] flex flex-col items-center gap-[16px] p-[32px] max-sm:p-[24px] text-center text-[var(--ink)]">
                        <span className="icon-box bg-[var(--bg-soft)] text-[var(--ink)]"><i className={`fa-solid ${icon} fa-fw`}></i></span>
                        <h3>{title}</h3>
                        <p className="text-muted-sm">{text}</p>
                        <div className="flex flex-wrap justify-center gap-[12px] mt-[8px]">
                            <Button onClick={onClose} label="Cancel" variant="btn-outline"></Button>
                            <Button type="submit" label={label} variant={`btn ${variant}`}></Button>
                        </div>
                    </form>
                </div>
            , document.body)}
        </>
    )
}
