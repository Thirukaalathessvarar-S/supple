import { istDay } from './istDay.js';

// how an order is delivered , the server picks the fee and the date from here , never from the client
// free and fast are no longer offered , old orders keep them so they still show the right fee and date
export const deliveryOptions = {
    standard: { fee: 40, days: 4 },
    free: { fee: 0, days: 4 },
    fast: { fee: 30, days: 2 },
};

export type DeliveryOption = keyof typeof deliveryOptions;

export const deliveryOptionValues = Object.keys(deliveryOptions) as DeliveryOption[];

// what a new order can pick
export const orderableDeliveryOptions: DeliveryOption[] = ['standard'];

// the fee for an order , only the standard delivery can become free
// freeFrom is the amount the admin set , an order of that amount or more after the promo discount pays no fee
// standardFee is the admin's fee for standard delivery , the other options keep their own
export function deliveryFeeFor(option: DeliveryOption, amount: number, freeFrom: number, standardFee: number = deliveryOptions.standard.fee) {
    if (option === 'standard' && amount >= freeFrom) {
        return 0;
    }
    return option === 'standard' ? standardFee : deliveryOptions[option].fee;
}

// where orders are sent from , the distance to the shopper's pincode decides the days
export const warehousePincode = '600001';

// working days by how close the pincode is , same first 3 digits is the same area , same first digit is the same region
const zoneDays = { local: 2, regional: 3, national: 5 };

export function daysForPincode(pincode: string) {
    if (pincode.slice(0, 3) === warehousePincode.slice(0, 3)) {
        return zoneDays.local;
    }
    if (pincode[0] === warehousePincode[0]) {
        return zoneDays.regional;
    }
    return zoneDays.national;
}

// sundays do not count , the day is read in india time
function addWorkingDays(from: Date, days: number) {
    const date = new Date(from);
    let left = days;
    while (left > 0) {
        date.setDate(date.getDate() + 1);
        if (new Date(istDay(date).date).getUTCDay() !== 0) {
            left--;
        }
    }
    return date;
}

// the shopper is told a window , this many working days wide
const windowDays = 1;

// the first and the last day the order should arrive , both follow the shopper's pincode
export function deliveryWindow(placedAt: Date, pincode: string) {
    const earliest = addWorkingDays(placedAt, daysForPincode(pincode));
    return { earliest, latest: addWorkingDays(earliest, windowDays) };
}

// the day an order is promised by , the end of its window
export function expectedDeliveryDate(placedAt: Date, pincode: string) {
    return deliveryWindow(placedAt, pincode).latest;
}
