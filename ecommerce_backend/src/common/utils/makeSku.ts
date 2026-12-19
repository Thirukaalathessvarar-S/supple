// one part of a sku : the first letters and digits of the text , in uppercase , é becomes E
function skuPart(text: string | undefined, length: number, fallback: string) {
    const letters = (text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return letters === '' ? fallback : letters.slice(0, length);
}

// CATEGORY 3 - BRAND 3 - first TITLE word 4 , e.g. fragrances + Chanel + Coco Noir -> FRA-CHA-COCO
export function skuPrefix(category: string, brand: string | undefined, title: string) {
    const firstWord = title.trim().split(/\s+/)[0];
    return `${skuPart(category, 3, 'GEN')}-${skuPart(brand, 3, 'GEN')}-${skuPart(firstWord, 4, 'ITEM')}`;
}

// the next free number for a prefix , FRA-CHA-COCO-001 then -002 ...
export function nextSku(prefix: string, usedSkus: string[]) {
    let highest = 0;
    usedSkus.forEach((sku) => {
        const number = Number(sku.slice(prefix.length + 1));
        if (Number.isInteger(number) && number > highest) {
            highest = number;
        }
    });
    return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}
