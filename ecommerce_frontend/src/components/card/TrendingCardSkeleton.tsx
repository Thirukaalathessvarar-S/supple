export function TrendingCardSkeleton(){
    return(
        <div className="trending-card flex-col gap-[20px] flex-1 max-lg:flex-none max-lg:w-[48%] max-md:w-[100%] bg-[var(--bg-soft)] animate-pulse">
            <div className="flex flex-col gap-[10px]">
                <div className="flex"><div className="w-[40%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                <div className="flex"><div className="w-[60%] py-[16px] rounded-full bg-[var(--tint)]"></div></div>
            </div>
            <div className="w-[60%] mx-auto aspect-square rounded-[10px] bg-[var(--tint)]"></div>
        </div>
    )
}
