import type {SelectOption} from '../interfaces/types.ts'

// the special page sort , the value is kept in the url as ?sort=
export const sortOptions: SelectOption[] = [
    {value:'' , label:'Relevance'},
    {value:'popular' , label:'Popularity'},
    {value:'price-low' , label:'Price : low to high'},
    {value:'price-high' , label:'Price : high to low'},
    {value:'rating' , label:'Customer rating'},
    {value:'discount' , label:'Discount'}
]
