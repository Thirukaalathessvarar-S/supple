export function SpecialProductCardSkeleton(){
    return(
        <div className="special-card animate-pulse">
            <div className="bg-[var(--tint)] pt-[40px] pr-[0px] pb-[0px] pl-[0px]">
                <div className="aspect-square"></div>
            </div>
            <div className="flex flex-col gap-[15px] max-md:gap-[12px] mt-auto p-[20px] max-md:p-[16px]">
                <div className="flex flex-col gap-[8px]">
                    <div className="flex"><div className="w-[30%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
                    <div className="flex"><div className="w-[70%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                </div>
                <div className="flex"><div className="w-[45%] py-[10px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="py-[20px] rounded-[10px] bg-[var(--tint)]"></div>
            </div>
        </div>
    )
}
