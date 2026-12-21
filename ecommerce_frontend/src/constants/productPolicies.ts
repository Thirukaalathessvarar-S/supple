// what the admin product form offers for return policy , warranty and shipping , custom text is allowed too
// the same default wording is on the product page when a product has none , and the server fills it in
export const defaultReturnPolicy = '7 days return policy';
export const defaultWarranty = '1 year warranty';
export const defaultShipping = 'Ships in 2 days';

export const returnPolicyOptions: string[] = [defaultReturnPolicy , 'No returns' , '10 days return policy' , '15 days return policy' , '30 days return policy'];
export const warrantyOptions: string[] = ['No warranty' , '6 months warranty' , defaultWarranty , '2 years warranty'];
export const shippingOptions: string[] = ['Ships in 1 day' , defaultShipping , 'Ships in 3 to 5 days' , 'Ships in 1 week'];
