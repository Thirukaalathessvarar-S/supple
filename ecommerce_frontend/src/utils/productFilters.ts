import type {Product , ProductFilters} from '../interfaces/types.ts'

// what the user pays , same rounding as the cart : 799 with 10 off is 719.1
export function finalPrice(product:Product){
    return Math.round(product.price * (100 - (product.discount ?? 0))) / 100;
}

// a price typed in the url or the box , anything that is not a number from 0 is ignored
export function readPrice(value:string | null){
    if(value===null || value.trim()===''){
        return null;
    }
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : null;
}

// every filter lives in the url , so a refresh or a shared link keeps it and another category starts clean
export function readFilters(searchParams:URLSearchParams){
    const filters: ProductFilters = {
        search:searchParams.get('q') ?? '',
        brands:(searchParams.get('brand') ?? '').split(',').filter((brand)=>brand!==''),
        minPrice:readPrice(searchParams.get('min')),
        maxPrice:readPrice(searchParams.get('max')),
        minRating:readPrice(searchParams.get('rating')),
        half:searchParams.get('half'),
    };
    return filters;
}

// best selling = first half (index below middle) , new arrival = second half
// skipBrand lets the brand counts show what each brand would add with the other filters on
export function isMatch(product:Product , index:number , middle:number , filters:ProductFilters , skipBrand:boolean){
    const price = finalPrice(product);
    const text = filters.search.trim().toLowerCase();
    return (text==='' || product.title.toLowerCase().includes(text) || (product.brand ?? '').toLowerCase().includes(text)) &&
        (skipBrand || filters.brands.length===0 || filters.brands.includes(product.brand ?? '')) &&
        (filters.minPrice===null || price >= filters.minPrice) &&
        (filters.maxPrice===null || price <= filters.maxPrice) &&
        (filters.minRating===null || product.rating >= filters.minRating) &&
        (filters.half===null || (filters.half==='first' ? index < middle : index >= middle));
}

// how many filters are on , the phone button and clear all show it
export function activeFilterCount(filters:ProductFilters){
    return [filters.search!=='' , filters.brands.length > 0 , filters.minPrice!==null || filters.maxPrice!==null , filters.minRating!==null , filters.half!==null].filter((isOn)=>isOn).length;
}

// the sort picked above the grid , an empty sort keeps the shop's own order
export function sortProducts(products:Product[] , sort:string){
    const sorted = [...products];
    if(sort==='price-low'){
        sorted.sort((a , b)=>finalPrice(a) - finalPrice(b));
    }
    else if(sort==='price-high'){
        sorted.sort((a , b)=>finalPrice(b) - finalPrice(a));
    }
    else if(sort==='rating'){
        sorted.sort((a , b)=>b.rating - a.rating);
    }
    else if(sort==='discount'){
        sorted.sort((a , b)=>(b.discount ?? 0) - (a.discount ?? 0));
    }
    else if(sort==='popular'){
        sorted.sort((a , b)=>(b.reviews?.length ?? 0) - (a.reviews?.length ?? 0));
    }
    return sorted;
}
