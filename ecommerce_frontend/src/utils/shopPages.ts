import type {Category , SelectOption} from '../interfaces/types.ts'

// the pages a banner , a showcase tile or the sale can open : the product list on home or a category
// a link saved before this list existed stays a choice , so saving the form does not change it by itself
export function shopPageOptions(categories:Category[] , saved:string){
    const options: SelectOption[] = [{value:'/#product-listing' , label:'All products on the home page'} , ...categories.map((category)=>({value:`/special/${category.name.toLowerCase()}` , label:category.name}))];
    if(saved!=='' && !options.some((option)=>option.value===saved)){
        options.push({value:saved , label:saved});
    }
    return options;
}
