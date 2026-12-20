// the product page's shape while its details load , so the page never sits blank
export function ProductPageSkeleton(){
    return(
        <section id="product-loading" className="bg-[var(--bg-soft)] pt-[30px] pr-[0px] pb-[45px] pl-[0px] max-lg:py-[25px] max-lg:px-[0px]">
            <div className="container flex flex-row flex-nowrap gap-[30px] max-lg:gap-[24px] max-md:flex-wrap justify-center items-start animate-pulse">
                {/* image */}
                <div className="w-[55%] max-md:w-[100%] aspect-[5/4] rounded-[24px] bg-[var(--tint)]"></div>
                {/* title , price , facts and buttons */}
                <div className="w-[45%] max-md:w-[100%] flex flex-col gap-[16px]">
                    <div className="flex"><div className="w-[80%] py-[14px] rounded-full bg-[var(--tint)]"></div></div>
                    <div className="flex"><div className="w-[40%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                    <div className="flex"><div className="w-[35%] py-[16px] rounded-full bg-[var(--tint)]"></div></div>
                    {[1 , 2 , 3 , 4].map((row)=>(
                        <div key={row} className="flex"><div className="w-[60%] py-[8px] rounded-full bg-[var(--tint)]"></div></div>
                    ))}
                    <div className="flex justify-between gap-[16px]">
                        <div className="w-[48%] py-[22px] rounded-[10px] bg-[var(--tint)]"></div>
                        <div className="w-[48%] py-[22px] rounded-[10px] bg-[var(--tint)]"></div>
                    </div>
                </div>
            </div>
        </section>
    )
}
