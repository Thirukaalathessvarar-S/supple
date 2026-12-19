// the price after the product's discount percent , rounded to whole rupees : 799 with 10 off is 719
export function finalPrice(price: number, discount: number | undefined) {
    return Math.round(price * (100 - (discount ?? 0)) / 100);
}
