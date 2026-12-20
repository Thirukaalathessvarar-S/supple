// why the store cancelled an order , the shop shows each one in words
export const cancelReasons = ['out_of_stock', 'not_reachable', 'address_issue', 'payment_failed', 'other'];

// the end of the shopper's notification , other says nothing more
export const cancelReasonText: { [reason: string]: string } = {
    out_of_stock: ' because it is out of stock',
    not_reachable: ' because we could not reach you',
    address_issue: ' because we could not deliver to the address',
    payment_failed: ' because the payment did not go through',
    other: '',
};
