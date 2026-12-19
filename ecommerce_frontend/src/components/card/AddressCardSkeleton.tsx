export function AddressCardSkeleton(){
    return(
        <div className="card w-[100%] flex flex-col gap-[12px] p-[20px] max-sm:p-[16px] animate-pulse">
            <div className="flex"><div className="w-[20%] py-[10px] rounded-full bg-[var(--tint)]"></div></div>
            <div className="flex"><div className="w-[80%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
            <div className="flex"><div className="w-[50%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
            <div className="flex"><div className="w-[35%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
        </div>
    )
}
