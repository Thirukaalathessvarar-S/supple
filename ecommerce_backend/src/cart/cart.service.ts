import { BadRequestException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from './schema/cart.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { addCartItemDto } from './dto/addCartItem.dto.js';
import { finalPrice } from '../common/utils/finalPrice.js';

@Injectable()
export class CartService {
    constructor(
        @InjectModel(Cart.name) private cartModel: any,
        @InjectModel(Product.name) private productModel: any,
    ) {}

    // every cart route answers with the whole cart , each item with the product's current discounted price and stock
    async cartItems(userId: string) {
        const cart = await this.cartModel.findOne({ user: userId }).populate({
            path: 'items.product',
            select: 'title category images price discount stock',
            populate: { path: 'category', select: 'name' },
        });
        if (!cart) {
            return [];
        }
        // a product deleted by an admin drops out of the cart
        return cart.items.filter((item: any) => item.product).map((item: any) => ({
            productId: item.product._id.toString(),
            title: item.product.title,
            category: item.product.category?.name ?? '',
            image: item.product.images?.[0] ?? '',
            price: finalPrice(item.product.price, item.product.discount),      // what the user pays , after the discount
            stock: item.product.stock ?? 0,
            quantity: item.quantity,
        }));
    }

    async findProduct(productId: string) {
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new NotFoundException('Product not found');
        }
        return product;
    }

    checkStock(product: any, quantity: number) {
        const stock = product.stock ?? 0;
        if (quantity > stock) {
            throw new BadRequestException(stock === 0 ? `${product.title} is out of stock` : `Only ${stock} of ${product.title} left in stock`);
        }
    }

    async getCart(userId: string) {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.cartItems(userId),
        };
    }

    async addItem(userId: string, dto: addCartItemDto) {
        const product = await this.findProduct(dto.productId);
        const cart = await this.cartModel.findOne({ user: userId }) ?? new this.cartModel({ user: userId, items: [] });

        // adding a product that is already in the cart raises its quantity
        const item = cart.items.find((cartItem: any) => cartItem.product.toString() === dto.productId);
        const quantity = (item?.quantity ?? 0) + dto.quantity;
        this.checkStock(product, quantity);
        if (item) {
            item.quantity = quantity;
        }
        else {
            cart.items.push({ product: dto.productId, quantity });
        }
        await cart.save();

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: await this.cartItems(userId),
            message: 'added to cart',
        };
    }

    async updateItem(userId: string, productId: string, quantity: number) {
        const product = await this.findProduct(productId);
        this.checkStock(product, quantity);
        const cart = await this.cartModel.findOneAndUpdate(
            { user: userId, 'items.product': productId },
            { $set: { 'items.$.quantity': quantity } },
        );
        if (!cart) {
            throw new NotFoundException('Product is not in your cart');
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.cartItems(userId),
            message: 'cart updated',
        };
    }

    async removeItem(userId: string, productId: string) {
        await this.cartModel.updateOne({ user: userId }, { $pull: { items: { product: productId } } });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.cartItems(userId),
            message: 'removed from cart',
        };
    }

    async clearCart(userId: string) {
        await this.cartModel.updateOne({ user: userId }, { $set: { items: [] } });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: [],
            message: 'cart cleared',
        };
    }
}
