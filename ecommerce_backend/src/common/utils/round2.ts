// money is kept to 2 decimals
export function round2(value: number) {
    return Math.round(value * 100) / 100;
}
