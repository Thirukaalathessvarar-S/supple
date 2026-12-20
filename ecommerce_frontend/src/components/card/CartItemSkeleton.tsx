// one cart row's shape while the cart loads , so the cart never reads as empty
export function CartItemSkeleton(){
    return(
        <div className="flex items-center gap-[16px] max-sm:gap-[12px] py-[20px] px-[20px] max-sm:px-[12px] border-solid border-b-[1px] border-[var(--line)] animate-pulse">
            <div className="w-[12%] max-sm:w-[22%] aspect-square rounded-[12px] bg-[var(--tint)]"></div>
            <div className="w-[60%] flex flex-col gap-[10px]">
                <div className="flex"><div className="w-[70%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="flex"><div className="w-[35%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
            </div>
            <div className="w-[16%] ml-auto py-[10px] rounded-full bg-[var(--tint)]"></div>
        </div>
    )
}
