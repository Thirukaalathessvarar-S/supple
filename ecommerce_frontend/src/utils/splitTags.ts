// "summer , cotton" becomes ['summer' , 'cotton']
export function splitTags(value:string | undefined){
    return (value ?? '').split(',').map((tag)=>tag.trim()).filter((tag)=>tag!=='');
}
