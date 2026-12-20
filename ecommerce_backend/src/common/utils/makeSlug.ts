// the readable part of a product address , Velvet Rose Matte Liquid Lipstick becomes velvet-rose-matte-liquid-lipstick
export function slugify(title: string) {
    const slug = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
    return slug || 'product';
}

// two products with the same title get -2 , -3 on the second and third
export function uniqueSlug(base: string, used: string[]) {
    if (!used.includes(base)) {
        return base;
    }
    let number = 2;
    while (used.includes(`${base}-${number}`)) {
        number++;
    }
    return `${base}-${number}`;
}
