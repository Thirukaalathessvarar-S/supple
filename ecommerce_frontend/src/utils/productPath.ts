// the readable address of a product , the id until the product has a slug , both open the same page
export function productPath(_id:string , slug?:string){
    return `/product/${slug || _id}`;
}
