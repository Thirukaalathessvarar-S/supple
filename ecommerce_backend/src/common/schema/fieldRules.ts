// true when a number has at most `places` digits after the dot , 18.99 * 100 is 1898.9999 so a small gap is allowed
export function hasDecimals(value: number | undefined, places: number) {
    if (value === undefined || value === null) {
        return true;
    }
    const scaled = value * 10 ** places;
    return Math.abs(scaled - Math.round(scaled)) < 1e-6;
}

// a positive number with a unit , e.g. 71.6mm , 6cm , 1.2m
export const dimensionPattern = /^\d+(\.\d+)?(mm|cm|m)$/;

// name@domain.tld , yup's own email check lets a@b through
export const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
