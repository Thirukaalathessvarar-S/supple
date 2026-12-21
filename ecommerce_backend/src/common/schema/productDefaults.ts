import * as yup from 'yup';

// the store's wording when a product has no return policy , warranty or shipping text of its own
// the shop's constants/productPolicies.ts holds the same three
export const defaultReturnPolicy = '7 days return policy';
export const defaultWarranty = '1 year warranty';
export const defaultShipping = 'Ships in 2 days';

// custom text stays as typed , an empty one becomes the default
export function policyText(fallback: string) {
    return yup.string().trim().max(120).transform((value) => value === '' ? fallback : value);
}
