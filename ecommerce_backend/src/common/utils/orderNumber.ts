// the short number shoppers see , the last 6 characters of the id in capitals
export function orderNumber(id: any) {
    return String(id).slice(-6).toUpperCase();
}

// what the shopper is told when the admin moves their order , placed never comes back
export const orderUpdateText: { [status: string]: string } = {
    shipped: 'is on its way',
    delivered: 'is delivered',
    cancelled: 'was cancelled',
};
