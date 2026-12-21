import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product } from './schema/product.schema.js';
import { createProductDto } from './dto/createProduct.dto.js';
import { updateProductDto } from './dto/updateProductDto.js';
import { listAdminProductDto } from './dto/listAdminProduct.dto.js';
import mongoose from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';
import { HttpStatus } from '@nestjs/common';
import { ConflictException } from '@nestjs/common';
import { Review } from '../review/schema/review.schema.js';
import { Category, categoryNameCollation } from '../category/schema/category.schema.js';
import { skuPrefix, nextSku } from '../common/utils/makeSku.js';
import { Order } from '../order/schema/order.schema.js';
import { escapeRegex } from '../common/utils/escapeRegex.js';
import { closestWord } from '../common/utils/closestWord.js';
import { slugify, uniqueSlug } from '../common/utils/makeSlug.js';
import { OnModuleInit } from '@nestjs/common';
import { finalPrice } from '../common/utils/finalPrice.js';
import { parseCsv } from '../common/utils/parseCsv.js';
import { importProductsDto, ImportRowResult, maxImportRows, requiredImportColumns } from './dto/importProducts.dto.js';
import { createProductSchema } from './dto/createProduct.dto.js';
import { ValidationError } from 'yup';
import { ShopperNotificationService } from '../shopper-notification/shopper-notification.service.js';

// the shop only sees approved reviews , old reviews with no status count as approved
export const approvedReviewsLookup = {
    $lookup: {
        from: 'reviews',
        let: { productId: '$_id' },
        pipeline: [
            { $match: { $expr: { $eq: ['$productId', '$$productId'] }, status: { $nin: ['pending', 'rejected'] } } },
            // aggregate skips schema defaults , so old reviews with no verified read as false here
            { $addFields: { verified: { $ifNull: ['$verified', false] } } },
            // product data is public , so a reviewer's email never leaves the server
            { $project: { reviewerEmail: 0 } },
        ],
        as: 'reviews',
    },
};

// how many orders two products must share before they show as bought together
export const minOrdersTogether = 2;

// the rating shown is the average of the approved reviews , so the stars match the reviews tab
// a product with no approved review keeps its stored rating
// rounded half up to one decimal like the reviews tab , $round would turn 4.25 into 4.2
export const reviewRating = {
    $set: {
        rating: {
            $cond: [{ $gt: [{ $size: '$reviews' }, 0] }, { $divide: [{ $floor: { $add: [{ $multiply: [{ $avg: '$reviews.rating' }, 10] }, 0.5] } }, 10] }, '$rating'],
        },
    },
};

// swaps the stored category id for { _id, name } , a product whose category is gone gets null
export const categoryLookup = [
    {
        $lookup: {
            from: 'categories',
            localField: 'category',
            foreignField: '_id',
            pipeline: [{ $project: { name: 1 } }],
            as: 'category',
        },
    },
    { $set: { category: { $ifNull: [{ $arrayElemAt: ['$category', 0] }, null] } } },
];

// a wishlist price note goes out only when the price after discount falls by at least this much
export const PRICE_DROP_PERCENT = 5;

// counted in whole paise , so 1000 to 950 is exactly 5% and not 4.999...
export function isBigPriceDrop(oldPrice: number, newPrice: number){
    const dropPaise = Math.round((oldPrice - newPrice) * 100);
    const neededPaise = Math.ceil(oldPrice * PRICE_DROP_PERCENT);
    return dropPaise > 0 && dropPaise >= neededPaise;
}

@Injectable()
export class ProductService implements OnModuleInit {
    constructor(
        @InjectModel(Product.name) private productModel: any,
        @InjectModel(Review.name) private reviewModel: any,
        @InjectModel(Category.name) private categoryModel: any,
        @InjectModel(Order.name) private orderModel: any,
        private shopperNotificationService: ShopperNotificationService,
    ) {}

    // a product can only use a category that exists in the categories collection
    async checkCategory(id: string){
        const category = await this.categoryModel.findById(id);
        if(!category){
            throw new BadRequestException('Category does not exist');
        }
        return category;
    }

    async findAll() {
        const products = await this.productModel.aggregate([
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:products
        }
    }

    // products saved before readable addresses get one when the server starts , only the missing ones are written
    async onModuleInit() {
        try {
            const missing = await this.productModel.find({ $or: [{ slug: { $exists: false } }, { slug: '' }, { slug: null }] }).select('title').sort({ createdAt: 1, _id: 1 });
            for (const product of missing) {
                await this.productModel.updateOne({ _id: product._id }, { $set: { slug: await this.freeSlug(product.title ?? '') } });
            }
        }
        catch {
            // a failed backfill never stops the server , the old /product/<id> links still work
        }
    }

    // the title's slug , with a number when another product already has it
    private async freeSlug(title: string) {
        const base = slugify(title);
        const used = await this.productModel.find({ slug: { $regex: `^${escapeRegex(base)}(-[0-9]+)?$` } }).distinct('slug');
        return uniqueSlug(base, used);
    }

    // the product page opened from a readable address
    async findBySlug(slug:string){
        const product = await this.productModel.findOne({ slug }).select('_id');
        if(!product){
            throw new NotFoundException('Product not found');
        }
        return this.findOne(String(product._id));
    }

    async findOne(id:string){
        const products = await this.productModel.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(id) } },
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        const product = products[0];
        if(!product){
            throw new NotFoundException('Product not found');
        }
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:product
        }
    }

    // the other products most often in the same order as this one , only real orders , no fallback
    async findBoughtTogether(id: string, limit = 4){
        const productId = new mongoose.Types.ObjectId(id);
        const product = await this.productModel.exists({ _id: productId });
        if(!product){
            throw new NotFoundException('Product not found');
        }
        const products = await this.orderModel.aggregate([
            { $match: { 'items.product': productId, status: { $ne: 'cancelled' } } },
            { $unwind: '$items' },
            { $match: { 'items.product': { $ne: productId } } },
            // an order lists a product once , so the count is the number of orders
            { $group: { _id: '$items.product', orders: { $sum: 1 }, quantity: { $sum: '$items.quantity' } } },
            // one shared order is chance , not "frequently" , so a pair needs at least two orders
            { $match: { orders: { $gte: minOrdersTogether } } },
            { $sort: { orders: -1, quantity: -1, _id: 1 } },
            { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
            // a product deleted since the order has no match and is dropped
            { $unwind: '$product' },
            { $match: { 'product.stock': { $gt: 0 } } },
            { $limit: limit },
            { $replaceRoot: { newRoot: '$product' } },
            // the same shape as the other product lists
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:products
        }
    }

    // products like a group (a cart , an order) : the group's categories share the places , in stock , best rated first , never another category
    async findRelatedFor(ids: string, limit = 4){
        const groupIds = ids.split(',').map((id) => new mongoose.Types.ObjectId(id));
        const group = await this.productModel.find({ _id: { $in: groupIds } }).select('category');

        // the categories with the most products in the group come first , at most one per place
        const counts: { [category: string]: number } = {};
        for(const product of group){
            const category = String(product.category);
            counts[category] = (counts[category] ?? 0) + 1;
        }
        const categories = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, limit);

        // one category takes 4 , two take 2 + 2 , three take 2 + 1 + 1 , four take 1 each
        const picked: any[] = [];
        for(let index = 0; index < categories.length; index++){
            const places = Math.floor(limit / categories.length) + (index < limit % categories.length ? 1 : 0);
            const products = await this.productModel.find({ category: categories[index], _id: { $nin: groupIds }, stock: { $gt: 0 } }).sort({ rating: -1, _id: 1 }).limit(places).select('_id');
            picked.push(...products.map((product: any) => product._id));
        }

        // a small category leaves places empty , the group's other categories fill them first
        if(picked.length < limit){
            const extra = await this.productModel.find({ category: { $in: categories }, _id: { $nin: [...groupIds, ...picked] }, stock: { $gt: 0 } }).sort({ rating: -1, _id: 1 }).limit(limit - picked.length).select('_id');
            picked.push(...extra.map((product: any) => product._id));
        }

        // still short , the places stay empty : a laptop beside a lipstick says the shop does not know what it sells

        // the same shape as the other product lists , kept in the picked order
        const products = await this.productModel.aggregate([
            { $match: { _id: { $in: picked } } },
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        const ordered = picked.map((id) => products.find((product: any) => String(product._id) === String(id))).filter(Boolean);
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:ordered
        }
    }

    async createProduct(dto: createProductDto){
        const category = await this.checkCategory(dto.category);
        // the sku is made here from the product data , the admin never types it
        const prefix = skuPrefix(category.name, dto.brand, dto.title);
        // two products saved at the same time can pick the same number , so a clash tries the next one
        for(let attempt = 1; attempt <= 5; attempt++){
            const used = await this.productModel.find({ sku: { $regex: `^${prefix}-[0-9]+$` } }).distinct('sku');
            try{
                const created = await this.productModel.create({ ...dto, sku: nextSku(prefix, used), slug: await this.freeSlug(dto.title) });
                const product = await created.populate('category', 'name');
                return{
                    success:true,
                    statusCode:201,
                    data:product,
                    message:'created successfully'
                }
            }
            catch(err){
                if(err instanceof mongoose.Error.ValidationError){
                    throw new BadRequestException(err.message);
                }
                // the sku or the slug was taken a moment ago , the next try picks new ones
                const isSkuClash = err instanceof Error && 'code' in err && err.code === 11000;
                if(!isSkuClash){
                    throw err;
                }
            }
        }
        throw new ConflictException('Could not make a unique sku , try again');
    }

    // a csv file of new products : every row is checked like the add form , then the good rows go in with one insertMany
    async importProducts(dto: importProductsDto){
        const rows = parseCsv(dto.csv);
        if(rows.length < 2){
            throw new BadRequestException('The file has no product rows under the header');
        }
        const header = rows[0].map((name) => name.trim());
        const missing = requiredImportColumns.filter((name) => !header.includes(name));
        if(missing.length > 0){
            throw new BadRequestException(`The header is missing ${missing.join(' , ')} , download the template to see the columns`);
        }
        const lines = rows.slice(1);
        if(lines.length > maxImportRows){
            throw new BadRequestException(`One file can add up to ${maxImportRows} products , split it into smaller files`);
        }

        const categories: { _id: mongoose.Types.ObjectId, name: string }[] = await this.categoryModel.find().select('name').lean();
        const categoryByName = new Map(categories.map((category) => [category.name.toLowerCase(), category]));
        const cellOf = (line: string[], name: string) => (line[header.indexOf(name)] ?? '').trim();
        // a title already in the store is skipped , so a file imported twice adds nothing twice
        const fileTitles = lines.map((line) => cellOf(line, 'title')).filter((title) => title !== '');
        const existing: { title?: string }[] = await this.productModel.find({ title: { $in: fileTitles } }).collation(categoryNameCollation).select('title').lean();
        const takenTitles = new Set(existing.map((product) => (product.title ?? '').toLowerCase()));
        const seenTitles = new Set<string>();

        const results: (ImportRowResult & { product?: createProductDto })[] = [];
        for(const [index, line] of lines.entries()){
            const cell = (name: string) => cellOf(line, name);
            const list = (name: string) => cell(name).split('|').map((value) => value.trim()).filter((value) => value !== '');
            const errors: string[] = [];
            const badFields = new Set<string>();
            // 1,999 and ₹1999 are read as 1999 , words are an error
            const number = (name: string) => {
                const raw = cell(name).replace(/[₹,\s]/g, '');
                if(raw === ''){
                    return undefined;
                }
                const value = Number(raw);
                if(Number.isNaN(value)){
                    errors.push(`${name} must be a number`);
                    badFields.add(name);
                    return undefined;
                }
                return value;
            };

            const title = cell('title');
            const categoryName = cell('category');
            const category = categoryByName.get(categoryName.toLowerCase());
            if(!category){
                errors.push(categoryName === '' ? 'category is required' : `category "${categoryName}" is not in the store`);
                badFields.add('category');
            }
            if(title !== '' && takenTitles.has(title.toLowerCase())){
                errors.push('a product with this title is already in the store');
            }
            else if(title !== '' && seenTitles.has(title.toLowerCase())){
                errors.push('this title is on an earlier row');
            }
            seenTitles.add(title.toLowerCase());

            const tags = list('tags');
            const draft = {
                category: category ? String(category._id) : '',
                title,
                brand: cell('brand') || undefined,
                price: number('price'),
                discount: number('discount'),
                stock: number('stock'),
                description: cell('description'),
                images: list('images'),
                tags: tags.length > 0 ? tags : undefined,
                returnPolicy: cell('returnPolicy') || undefined,
                warrantyInformation: cell('warrantyInformation') || undefined,
                shippingInformation: cell('shippingInformation') || undefined
            };
            let product: createProductDto | undefined;
            try{
                product = await createProductSchema.validate(draft, { abortEarly: false }) as createProductDto;
            }
            catch(err){
                if(!(err instanceof ValidationError)){
                    throw err;
                }
                // one message per field , a field already named above is not named again
                const fieldErrors = err.inner.length > 0 ? err.inner : [err];
                fieldErrors.forEach((fieldError) => {
                    const field = (fieldError.path ?? '').split(/[.[]/)[0];
                    if(!badFields.has(field)){
                        badFields.add(field);
                        errors.push(fieldError.message);
                    }
                });
            }
            results.push({ row: index + 2, title, category: category?.name ?? categoryName, price: draft.price, discount: draft.discount, stock: draft.stock, image: draft.images[0] ?? '', errors, product: errors.length === 0 ? product : undefined });
        }

        const ready = results.filter((result) => result.product);
        const rowsOut = () => results.map(({ product: _product, ...result }) => result);
        if(dto.dryRun){
            return{
                success:true,
                statusCode:200,
                data:{ rows: rowsOut(), ready: ready.length, added: 0 },
                message:`${ready.length} of ${results.length} rows are ready to add`
            }
        }
        if(ready.length === 0){
            throw new BadRequestException('No row is ready to add , fix the rows with errors and try again');
        }

        // skus and addresses are picked here for the whole file , so two rows never get the same one
        const usedSkus = new Map<string, string[]>();
        const usedSlugs = new Map<string, string[]>();
        const docs = [];
        for(const result of ready){
            const product = result.product as createProductDto;
            const prefix = skuPrefix(result.category, product.brand, product.title);
            if(!usedSkus.has(prefix)){
                usedSkus.set(prefix, await this.productModel.find({ sku: { $regex: `^${prefix}-[0-9]+$` } }).distinct('sku'));
            }
            const skus = usedSkus.get(prefix) as string[];
            const sku = nextSku(prefix, skus);
            skus.push(sku);
            const base = slugify(product.title);
            if(!usedSlugs.has(base)){
                usedSlugs.set(base, await this.productModel.find({ slug: { $regex: `^${escapeRegex(base)}(-[0-9]+)?$` } }).distinct('slug'));
            }
            const slugs = usedSlugs.get(base) as string[];
            const slug = uniqueSlug(base, slugs);
            slugs.push(slug);
            docs.push({ ...product, sku, slug });
        }

        let failed = new Set<number>();
        try{
            await this.productModel.insertMany(docs, { ordered: false });
        }
        catch(err){
            // ordered false keeps adding after a clash , only the clashing rows are left out
            const writeErrors = (err as { writeErrors?: { index: number }[] }).writeErrors;
            if(!Array.isArray(writeErrors)){
                throw err;
            }
            failed = new Set(writeErrors.map((writeError) => writeError.index));
            failed.forEach((docIndex) => ready[docIndex].errors.push('not added , its sku or address was taken at the same moment , import it again'));
        }
        const added = ready.length - failed.size;
        return{
            success:true,
            statusCode:201,
            data:{ rows: rowsOut(), ready: ready.length, added },
            message:`${added} products added`
        }
    }

    async updateProduct(id: string, dto:updateProductDto){
        if(dto.category){
            await this.checkCategory(dto.category);
        }
        // the old stock and price tell if this update brings the product back in stock or makes it cheaper
        const isWatched = (dto.stock !== undefined && dto.stock > 0) || dto.price !== undefined || dto.discount !== undefined;
        const before = isWatched ? await this.productModel.findById(id).select('stock price discount') : null;
        let product;
        try{
            product = await this.productModel.findByIdAndUpdate(id , dto , {returnDocument: 'after', runValidators: true}).populate('category', 'name');
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('Product with this sku already exists');
            }
            throw err;
        }
        if(!product){
            throw new NotFoundException('Product not found');
        }
        // a failed notification never fails the update
        if(before){
            const isBackInStock = (before.stock ?? 0) <= 0 && (product.stock ?? 0) > 0;
            const oldPrice = finalPrice(before.price, before.discount);
            const newPrice = finalPrice(product.price, product.discount);
            // a restock already shows the new price , and a product nobody can buy is not worth a price note
            const isPriceDrop = !isBackInStock && isBigPriceDrop(oldPrice, newPrice) && (product.stock ?? 0) > 0;
            if(isBackInStock){
                await this.shopperNotificationService.notifyBackInStock(product).catch(() => {});
            }
            if(isPriceDrop){
                await this.shopperNotificationService.notifyPriceDrop(product, oldPrice, newPrice).catch(() => {});
            }
        }
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:product,
            message:'updated successfully'
        }
    }

    async deleteProduct(id:string){
        const product = await this.productModel.findByIdAndDelete(id);
        if(!product){
            throw new NotFoundException('Product not found');
        }
        await this.reviewModel.deleteMany({ productId: id });
        return{
            success:true,
            statusCode:HttpStatus.OK,
            data:product,
            message:'delted successfully'
        }
    }

    // the shop url carries the category name , so the name is looked up once and products are matched by its id
    // one chunk of a list : sorted newest first with _id as the tie breaker , so chunks never overlap or skip a product
    async productPage(match: any, lookups: any[], skip: number, limit: number){
        const [page] = await this.productModel.aggregate([
            { $match: match },
            { $sort: { createdAt: -1, _id: -1 } },
            {
                $facet: {
                    data: [{ $skip: skip }, { $limit: limit }, ...lookups],
                    total: [{ $count: 'count' }],
                },
            },
        ]);
        const total = page.total[0]?.count ?? 0;
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: page.data,
            total,
            hasMore: skip + page.data.length < total,
        };
    }

    // the admin table , one page at a time with the search and filters done here
    async findAdminPage(query: listAdminProductDto){
        const match: any = {};
        if(query.search !== ''){
            match.title = { $regex: escapeRegex(query.search), $options: 'i' };
        }
        if(query.category !== ''){
            match.category = new mongoose.Types.ObjectId(query.category);
        }
        if(query.stock === 'out'){
            match.stock = 0;
        }
        else if(query.stock === 'low'){
            match.stock = { $gt: 0, $lt: 10 };
        }
        else if(query.stock === 'in'){
            match.stock = { $gte: 10 };
        }
        const total = await this.productModel.countDocuments(match);
        const totalPages = Math.max(1, Math.ceil(total / query.limit));
        // a delete can empty the last page , so a page past the end gets the last one
        const page = Math.min(query.page, totalPages);
        const products = await this.productModel.aggregate([
            { $match: match },
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: (page - 1) * query.limit },
            { $limit: query.limit },
            ...categoryLookup,
        ]);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: products,
            total,
            page,
            totalPages,
        };
    }

    async findProductByCategory(name:string , skip = 0 , limit?:number){
        const category = await this.categoryModel.findOne({ name: name.trim() }).collation(categoryNameCollation);
        if(!category){
            if(limit){
                return { success: true, statusCode: HttpStatus.OK, data: [], total: 0, hasMore: false };
            }
            return { success: true, statusCode: HttpStatus.OK, data: [] };
        }
        // with a limit only one chunk is sent , without one the whole category as before
        if(limit){
            return this.productPage({ category: category._id }, [...categoryLookup, approvedReviewsLookup, reviewRating], skip, limit);
        }
        const products = await this.productModel.aggregate([
            { $match: { category: category._id } },
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ])
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: products,
        };
    }

    // a typo finds nothing , so each typed word is swapped for the nearest word in the shop's titles , brands and categories
    async searchSuggestion(search: string) {
        const words = search.toLowerCase().split(/\s+/).filter((word) => word !== '');
        if (words.length === 0 || search.trim().length < 3) {
            return null;
        }
        const [titles, brands, categories] = await Promise.all([
            this.productModel.distinct('title'),
            this.productModel.distinct('brand'),
            this.categoryModel.distinct('name'),
        ]);
        const known = [...new Set([...titles, ...brands, ...categories]
            .flatMap((text: string) => String(text ?? '').toLowerCase().split(/[^a-z0-9]+/))
            .filter((word: string) => word.length >= 3))];
        const fixed = words.map((word) => known.includes(word) ? word : closestWord(word, known) ?? word);
        const suggestion = fixed.join(' ');
        return suggestion !== words.join(' ') ? suggestion : null;
    }

    async searchProducts(search: string , skip = 0 , limit?:number) {
        const found = await this.searchMatching(search, skip, limit);
        if (found.data.length > 0) {
            return found;
        }
        const suggestion = await this.searchSuggestion(search);
        if (!suggestion) {
            return found;
        }
        // the shopper sees what was searched instead
        return { ...(await this.searchMatching(suggestion, skip, limit)), suggestion };
    }

    async searchMatching(search: string , skip = 0 , limit?:number): Promise<any> {
        const text = escapeRegex(search);
        // a search can match a category name , which is stored on the category , not the product
        const categoryIds = await this.categoryModel.find({ name: { $regex: text, $options: 'i' } }).distinct('_id');
        const match = {
            $or: [
                { title: { $regex: text, $options: 'i' } },
                { brand: { $regex: text, $options: 'i' } },
                { category: { $in: categoryIds } },
                { tags: { $regex: text, $options: 'i' } },
            ],
        };
        if(limit){
            return this.productPage(match, [...categoryLookup, approvedReviewsLookup, reviewRating], skip, limit);
        }
        const products = await this.productModel.aggregate([
            { $match: match },
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: products
        };
    }

    // { $project: { title: 1, price: 1 } }
    async selectProducts(select: string) {
        const fields = [...new Set(select.split(',').map((field) => field.trim()))];
        const project: Record<string, 0 | 1> = {};
        for (const field of fields) {
            project[field] = 1;
        }
        if (!fields.includes('_id')) {
            project._id = 0;
        }
        const stages: any[] = [{ $project: project }];
        if (fields.includes('category')) {
            stages.push(...categoryLookup);
        }
        const products = await this.productModel.aggregate(stages);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: products,
        };
    }
}
