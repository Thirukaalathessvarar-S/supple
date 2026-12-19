// white text needs a dark enough colour behind it , above this brightness dark text reads better
const LIGHT_LIMIT = 0.179;

// a hex colour such as #716f6f , true when it is light enough that the text should turn dark
export function isLightColor(hex: string) {
    const [red, green, blue] = [1, 3, 5].map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue > LIGHT_LIMIT;
}
