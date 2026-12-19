import {useSearchParams} from 'react-router'
import {finalPrice , readFilters , isMatch , activeFilterCount} from '../../utils/productFilters.ts'
import type {BrandCount , PriceRange , SpecialFiltersProps} from '../../interfaces/types.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {ChoiceInput} from '../../components/button/ChoiceInput.tsx'

// the nearest tidy chip boundary : 14.39 becomes 15 , 35.99 becomes 40 , 640 becomes 600
function tidyPrice(price:number){
    const magnitude = Math.pow(10 , Math.floor(Math.log10(price)));
    let tidy = magnitude;
    [1 , 1.5 , 2 , 2.5 , 3 , 4 , 5 , 6 , 8 , 10].forEach((step)=>{
        if(Math.abs(step * magnitude - price) < Math.abs(tidy - price)){
            tidy = step * magnitude;
        }
    });
    return tidy;
}

// up to four chips from the category's own prices , cut at the quarters so one very high price cannot squash the rest
function priceRanges(prices:number[]): PriceRange[] {
    const sorted = [...new Set(prices)].sort((a , b)=>a - b);
    if(sorted.length < 4){
        return [];
    }
    // a boundary is kept only when the chip below it has a product , and the last chip must have one too
    const bounds:number[] = [];
    [1 , 2 , 3].forEach((part)=>{
        const bound = tidyPrice(sorted[Math.floor(sorted.length * part / 4)]);
        const from = bounds.length ? bounds[bounds.length - 1] : 0;
        if(bound > from && sorted.some((price)=>price >= from && price < bound)){
            bounds.push(bound);
        }
    });
    while(bounds.length && !sorted.some((price)=>price >= bounds[bounds.length - 1])){
        bounds.pop();
    }
    if(bounds.length===0){
        return [];
    }
    const ranges: PriceRange[] = [{label:`Under ₹${bounds[0].toLocaleString('en-in')}` , min:null , max:bounds[0]}];
    for(let i = 1; i < bounds.length; i++){
        ranges.push({label:`₹${bounds[i - 1].toLocaleString('en-in')} – ₹${bounds[i].toLocaleString('en-in')}` , min:bounds[i - 1] , max:bounds[i]});
    }
    ranges.push({label:`₹${bounds[bounds.length - 1].toLocaleString('en-in')} & above` , min:bounds[bounds.length - 1] , max:null});
    return ranges;
}

// the filter panel , every choice is written to the url and the page reads it from there
export function SpecialFilters({products , isFilterOpen} : SpecialFiltersProps){
    const [searchParams , setSearchParams] = useSearchParams();
    const filters = readFilters(searchParams);
    const isPriceWrong = filters.minPrice!==null && filters.maxPrice!==null && filters.minPrice > filters.maxPrice;
    const middle = Math.ceil(products.length / 2);
    const activeCount = activeFilterCount(filters);

    // the six brands with the most products in this category , ties in a to z order
    const allBrands: BrandCount[] = [];
    products.forEach((product)=>{
        if(!product.brand){
            return;
        }
        const found = allBrands.find((row)=>row.brand===product.brand);
        if(found){
            found.count += 1;
        }
        else{
            allBrands.push({brand:product.brand , count:1});
        }
    });
    allBrands.sort((a , b)=>b.count - a.count || a.brand.localeCompare(b.brand));
    const brandRows: BrandCount[] = allBrands.slice(0 , 6).map((row)=>({brand:row.brand , count:products.filter((product , index)=>product.brand===row.brand && isMatch(product , index , middle , filters , true)).length}));

    const prices = products.map((product)=>finalPrice(product));
    const lowest = prices.length ? Math.floor(Math.min(...prices)) : 0;
    const highest = prices.length ? Math.ceil(Math.max(...prices)) : 0;
    const ranges = priceRanges(prices);

    // replace keeps typing in the search box from filling the back button history
    function setFilter(key:string , value:string){
        const next = new URLSearchParams(searchParams);
        if(value===''){
            next.delete(key);
        }
        else{
            next.set(key , value);
        }
        setSearchParams(next , {replace:true});
    }

    function handleBrand(brand:string){
        const next = filters.brands.includes(brand) ? filters.brands.filter((row)=>row!==brand) : [...filters.brands , brand];
        setFilter('brand' , next.join(','));
    }

    // a chip fills min and max , picking it again clears them
    function handlePriceRange(range:PriceRange){
        const next = new URLSearchParams(searchParams);
        const isActive = filters.minPrice===range.min && filters.maxPrice===range.max;
        next.delete('min');
        next.delete('max');
        if(!isActive && range.min!==null){
            next.set('min' , String(range.min));
        }
        if(!isActive && range.max!==null){
            next.set('max' , String(range.max));
        }
        setSearchParams(next , {replace:true});
    }

    // rating and best selling are one choice each , a second click turns it off
    function handleChoice(key:string , value:string){
        setFilter(key , searchParams.get(key)===value ? '' : value);
    }

    function handleClear(){
        setSearchParams(new URLSearchParams() , {replace:true});
    }

    return(
        <aside className={`flex flex-col gap-[20px] p-[20px] max-sm:p-[16px] rounded-[20px] bg-(color:--surface) border-solid border-[1px] border-(color:--line) ${isFilterOpen ? '' : 'max-md:hidden'}`}>
            <div className="flex justify-between items-center gap-[12px]">
                <h2 className="serif-title">Filters</h2>
                {activeCount > 0 && <Button onClick={handleClear} label="Clear all" variant="label" className="underline cursor-pointer"></Button>}
            </div>

            <Input type="search" name="q" icon="fa-magnifying-glass" value={filters.search} maxLength={50} placeholder="search" onChange={(field)=>setFilter('q' , field.value)}></Input>

            <div>
                <p className="eyebrow muted-color mb-[10px]">Price</p>
                {ranges.length > 0 &&
                    <ul className="flex flex-wrap gap-[8px] mb-[12px]">
                        {ranges.map((range)=>(
                            <li key={range.label}>
                                <label className="chip-check text-nowrap">
                                    <ChoiceInput type="checkbox" checked={filters.minPrice===range.min && filters.maxPrice===range.max} onChange={()=>handlePriceRange(range)}></ChoiceInput>
                                    <span><i className="text-[var(--tertiary)] fa-solid fa-tag"></i> {range.label}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                }
                <div className="flex gap-[12px]">
                    <div className="flex-1 min-w-0">
                        <Input label="Min ₹" id="min" type="number" labelVariant="text-muted-sm" min={0} inputMode="decimal" value={searchParams.get('min') ?? ''} placeholder={`${lowest}`} onChange={(field)=>setFilter('min' , field.value)}></Input>
                    </div>
                    <div className="flex-1 min-w-0">
                        <Input label="Max ₹" id="max" type="number" labelVariant="text-muted-sm" min={0} inputMode="decimal" value={searchParams.get('max') ?? ''} placeholder={`${highest}`} onChange={(field)=>setFilter('max' , field.value)}></Input>
                    </div>
                </div>
                {isPriceWrong && <p className="red-text">Min ₹ must not be more than Max ₹</p>}
            </div>

            {brandRows.length > 0 &&
                <div>
                    <p className="eyebrow muted-color mb-[10px]">Brand</p>
                    <ul className="flex flex-wrap gap-[8px]">
                        {brandRows.map((row)=>(
                            <li key={row.brand}>
                                <label className="chip-check text-nowrap">
                                    <ChoiceInput type="checkbox" checked={filters.brands.includes(row.brand)} isDisabled={row.count===0 && !filters.brands.includes(row.brand)} onChange={()=>handleBrand(row.brand)}></ChoiceInput>
                                    <span>{row.brand} ({row.count})</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            }

            <div>
                <p className="eyebrow muted-color mb-[10px]">Rating</p>
                <ul className="flex flex-wrap gap-[8px]">
                    {[4 , 3].map((rating)=>(
                        <li key={rating}>
                            <label className="chip-check text-nowrap">
                                <ChoiceInput type="checkbox" checked={filters.minRating===rating} onChange={()=>handleChoice('rating' , String(rating))}></ChoiceInput>
                                <span><i className="text-[var(--tertiary)] fa-solid fa-star"></i> {rating}+</span>
                            </label>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <p className="eyebrow muted-color mb-[10px]">More</p>
                <ul className="flex flex-wrap gap-[8px]">
                    <li>
                        <label className="chip-check text-nowrap">
                            <ChoiceInput type="checkbox" checked={filters.half==='first'} onChange={()=>handleChoice('half' , 'first')}></ChoiceInput>
                            <span><i className="text-[var(--tertiary)] fa-solid fa-fire"></i> Best selling</span>
                        </label>
                    </li>
                    <li>
                        <label className="chip-check text-nowrap">
                            <ChoiceInput type="checkbox" checked={filters.half==='second'} onChange={()=>handleChoice('half' , 'second')}></ChoiceInput>
                            <span><i className="text-[var(--tertiary)] fa-solid fa-wand-magic-sparkles"></i> New arrival</span>
                        </label>
                    </li>
                </ul>
            </div>
        </aside>
    )
}
