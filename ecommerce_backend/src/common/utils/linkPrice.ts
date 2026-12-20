// the price of the product a shop link opens , /product/<slug> or /product/<id> , null for a category or any other page
export async function linkPrice(productModel: any, link: string | undefined) {
    const key = /^\/product\/([^/?#]+)$/.exec(link ?? '')?.[1];
    if (!key) {
        return null;
    }
    const product = await productModel.findOne(/^[0-9a-fA-F]{24}$/.test(key) ? { _id: key } : { slug: key }).select('price discount').lean();
    return product ? { price: product.price as number, discount: (product.discount ?? 0) as number } : null;
}
