import type {DetailTabItem , ReturnFaq , SelectOption} from '../interfaces/types.ts'

export const detailTabs: DetailTabItem[] = [
    {tab:'reviews' , label:'Reviews' , shortLabel:'Reviews'},
    {tab:'description' , label:'Description' , shortLabel:'Description'},
    {tab:'info' , label:'Additional Information' , shortLabel:'Info'},
    {tab:'returns' , label:'Returns and exchanges' , shortLabel:'Returns'},
];

export const reviewSorts: SelectOption[] = [
    {value:'newest' , label:'Newest'},
    {value:'highest' , label:'Highest rating'},
    {value:'lowest' , label:'Lowest rating'},
];

export const returnFaqs: ReturnFaq[] = [
    {question:'How do I return or exchange an item?' , answer:'Open the order from your account, choose the item and ask for a return or an exchange. We pick it up from your delivery address.'},
    {question:'When will I get my refund?' , answer:'Once the item reaches us and passes a quick check, the money goes back to your original payment method within 5 to 7 working days.'},
    {question:'What if I receive a damaged or wrong item?' , answer:'Tell us within 48 hours of delivery with a photo of the item, and we will send a replacement or a full refund at no extra cost.'},
    {question:'Which items can not be returned?' , answer:'Opened beauty and personal care products, innerwear and items sold as final sale can not be returned for hygiene reasons.'},
];
