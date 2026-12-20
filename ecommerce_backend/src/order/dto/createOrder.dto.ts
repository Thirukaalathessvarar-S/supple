import * as yup from 'yup';
import { addressFields } from '../../common/schema/addressFields.js';
import { type DeliveryOption, orderableDeliveryOptions } from '../../common/utils/deliveryOptions.js';
import { maxPointsPerOrder } from '../../common/utils/rewardPoints.js';

// the items and prices come from the server , the user's cart or the one buy now product , never from the body
// buy now orders one product and leaves the cart alone
export const buyNowRule = yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'buyNow.productId must be a valid product id'),
    quantity: yup.number().required().integer().min(1),
}).noUnknown().default(undefined);

// checkout from the cart sends the products it orders , only these leave the cart
export const itemsRule = yup.array().of(yup.object({
    productId: yup.string().required().matches(/^[0-9a-fA-F]{24}$/, 'items.productId must be a valid product id'),
    quantity: yup.number().required().integer().min(1),
}).noUnknown()).min(1).max(50).default(undefined)
    .test('unique', 'items must not list a product twice', (items) => !items || new Set(items.map((item) => item.productId)).size === items.length);

// one of the two , never both
export const oneSourceTest = (body: any) => !(body?.buyNow && body?.items);

export const createOrderSchema = yup.object({
    buyNow: buyNowRule,
    items: itemsRule,
    address: yup.object(addressFields).noUnknown().required(),
    paymentMethod: yup.string().required().oneOf(['card', 'upi', 'cod'], 'paymentMethod must be card, upi or cod'),
    // only the choice comes from the client , the fee and the date come from deliveryOptions
    deliveryOption: yup.string().oneOf(orderableDeliveryOptions, `deliveryOption must be ${orderableDeliveryOptions.join(' or ')}`).default('standard'),
    // how many points the shopper wants to spend , the server lowers it to what is allowed
    pointsToUse: yup.number().integer('pointsToUse must be a whole number').min(0, 'pointsToUse can not be negative').max(maxPointsPerOrder, `pointsToUse must be at most ${maxPointsPerOrder}`).default(0),
    // optional , empty means no code
    promoCode: yup.string().trim().uppercase().max(20, 'promoCode must be at most 20 characters').default(''),
}).noUnknown().test('one-source', 'send buyNow or items , not both', oneSourceTest);

export class createOrderDto {
    buyNow?: {
        productId: string;
        quantity: number;
    };
    items?: {
        productId: string;
        quantity: number;
    }[];
    paymentMethod: 'card' | 'upi' | 'cod';
    deliveryOption: DeliveryOption;
    promoCode?: string;
    pointsToUse?: number;
    address: {
        name: string;
        phone: string;
        address: string;
        landmark: string;
        city: string;
        state: string;
        pincode: string;
    };
}
