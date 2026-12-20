import { BadRequestException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Wishlist } from './schema/wishlist.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { categoryLookup, approvedReviewsLookup, reviewRating } from '../product/product.service.js';

const MAX_WISHLIST = 100;

@Injectable()
export class WishlistService {
    constructor(
        @InjectModel(Wishlist.name) private wishlistModel: any,
        @InjectModel(Product.name) private productModel: any,
    ) {}

    // every wishlist route answers with the whole list , newest added first ,
    // each product in the same shape as the product list endpoints
    async wishlistProducts(userId: string) {
        const wishlist = await this.wishlistModel.findOne({ user: userId });
        if (!wishlist || wishlist.products.length === 0) {
            return [];
        }
        const products = await this.productModel.aggregate([
            { $match: { _id: { $in: wishlist.products } } },
            ...categoryLookup,
            approvedReviewsLookup,
            reviewRating,
        ]);
        const byId = new Map(products.map((product: any) => [product._id.toString(), product]));

        // a product deleted by an admin drops out , and out of the stored list so it does not use up the limit
        const gone = wishlist.products.filter((id: any) => !byId.has(id.toString()));
        if (gone.length > 0) {
            await this.wishlistModel.updateOne({ user: userId }, { $pull: { products: { $in: gone } } });
        }
        return [...wishlist.products].reverse().map((id: any) => byId.get(id.toString())).filter((product: any) => product);
    }

    async getWishlist(userId: string) {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.wishlistProducts(userId),
        };
    }

    // matches when the product is already saved (adding it again changes nothing) or there is room for one more
    async addToSet(userId: string, productId: string, upsert: boolean) {
        return this.wishlistModel.findOneAndUpdate(
            { user: userId, $or: [{ products: productId }, { [`products.${MAX_WISHLIST - 1}`]: { $exists: false } }] },
            { $addToSet: { products: productId } },
            { upsert },
        );
    }

    async addItem(userId: string, productId: string) {
        const product = await this.productModel.exists({ _id: productId });
        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // the first add creates the wishlist (upsert) , a full one does not match the filter ,
        // so the upsert tries a second wishlist for the user and the unique index refuses it
        try {
            await this.addToSet(userId, productId, true);
        }
        catch (error: any) {
            if (error?.code !== 11000) {
                throw error;
            }
            // also hit when two first adds race , then the wishlist exists now and a plain update works
            const updated = await this.addToSet(userId, productId, false);
            if (!updated) {
                throw new BadRequestException('Your wishlist is full');
            }
        }

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: await this.wishlistProducts(userId),
            message: 'added to wishlist',
        };
    }

    // removing a product that is not saved is not an error
    async removeItem(userId: string, productId: string) {
        await this.wishlistModel.updateOne({ user: userId }, { $pull: { products: productId } });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.wishlistProducts(userId),
            message: 'removed from wishlist',
        };
    }
}
