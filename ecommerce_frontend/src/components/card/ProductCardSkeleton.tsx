export function ProductCardSkeleton(){
    return(
        <div className="product-card-size rounded-[24px] flex flex-col gap-[15px] border-solid border-[1px] border-[var(--line)] overflow-hidden animate-pulse">
            {/* image */}
            <div className="bg-[var(--tint)] aspect-square"></div>
            <div className="flex flex-col gap-[15px] max-md:gap-[12px] max-sm:gap-[10px] mt-auto p-[20px] max-md:p-[16px] max-sm:p-[12px]">
                {/* category + title */}
                <div className="flex flex-col gap-[8px]">
                    <div className="flex"><div className="w-[30%] py-[6px] rounded-full bg-[var(--tint)]"></div></div>
                    <div className="flex"><div className="w-[70%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                </div>
                {/* price */}
                <div className="flex"><div className="w-[45%] py-[10px] rounded-full bg-[var(--tint)]"></div></div>
                {/* button */}
                <div className="py-[20px] rounded-[10px] bg-[var(--tint)]"></div>
            </div>
        </div>
    )
}
