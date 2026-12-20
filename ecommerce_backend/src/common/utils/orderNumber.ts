// the short number shoppers see , SUP-10234 , an order without one yet shows the last 6 characters of its id
export function orderNumber(id: any, number?: number | null) {
    return number ? `SUP-${number}` : String(id).slice(-6).toUpperCase();
}

// the first short number , the count goes up by one per order
export const firstOrderNumber = 10001;

// the statuses an order is still on its way in , not delivered and not cancelled
export const openOrderStatuses = ['placed', 'packed', 'shipped', 'out_for_delivery'];

// what the shopper is told when the admin moves their order , placed never comes back
export const orderUpdateText: { [status: string]: string } = {
    packed: 'is packed and ready to ship',
    shipped: 'is on its way',
    out_for_delivery: 'is out for delivery today',
    delivered: 'is delivered',
    cancelled: 'was cancelled',
};
