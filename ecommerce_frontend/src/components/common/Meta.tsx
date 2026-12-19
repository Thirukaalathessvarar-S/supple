export function Meta({label , content , icon} : {label:string , content:string , icon:string}){
    return(
        <div className="shrink-0 flex items-center gap-[5px] max-sm:w-[100%]">
            <p className="badge-pill size-10 justify-center gap-[8px] badge-icon"><i className={`fa-solid ${icon} text-[var(--accent-violet-tint)]`}></i></p>
            <p className="text-muted-sm text-nowrap max-sm:text-wrap">{content}</p>
        </div>
    )
}