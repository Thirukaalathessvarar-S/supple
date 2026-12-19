// one point for every full 100 rupees paid , the amount is the items after the promo discount , delivery is not counted
export const rupeesPerPoint = 100;

export function pointsFor(amount: number) {
    return Math.max(0, Math.floor(Math.round(amount * 100) / 100 / rupeesPerPoint));
}

// what one point takes off an order , in rupees
export const rupeesPerPointSpent = 5;

// one order can spend at most this many points
export const maxPointsPerOrder = 25;

// points can be spent this many months after the order is delivered
export const pointsValidMonths = 12;
