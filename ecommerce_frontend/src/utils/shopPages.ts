import type {AdminProduct , Category , SelectOption} from '../interfaces/types.ts'
import {productPath} from './productPath.ts'

// the pages a banner , a showcase tile or the sale can open : the product list on home , a category or one product
// a link saved before this list existed stays a choice , so saving the form does not change it by itself
export function shopPageOptions(categories:Category[] , saved:string , products:AdminProduct[]){
    const options: SelectOption[] = [
        {value:'/#product-listing' , label:'All products on the home page'},
        ...categories.map((category)=>({value:`/special/${category.name.toLowerCase()}` , label:`Category : ${category.name}`})),
        ...products.map((product)=>({value:productPath(product._id , product.slug) , label:`Product : ${product.title}`})),
    ];
    if(saved!=='' && !options.some((option)=>option.value===saved)){
        options.push({value:saved , label:saved});
    }
    return options;
}

// the same pages for the searchable box : the labels to type and pick , each with the address it sends
export function shopPageSearch(categories:Category[] , saved:string , products:AdminProduct[]){
    const options = shopPageOptions(categories , saved , products);
    return {options:options.map((option)=>option.label) , sendValues:Object.fromEntries(options.map((option)=>[option.label , option.value]))};
}
