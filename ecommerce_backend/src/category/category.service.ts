import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Category } from './schema/category.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { createCategoryDto } from './dto/createCategory.dto.js';
import { updateCategoryDto } from './dto/updateCategory.dto.js';

@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category.name) private categoryModel: any,
        @InjectModel(Product.name) private productModel: any,
        @InjectModel(Order.name) private orderModel: any,
    ) {}

    // each category comes with productCount , counted from products that point to its id
    async findAll() {
        const categories = await this.categoryModel.aggregate([
            {
                $lookup: {
                    from: 'products',
                    let: { categoryId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$category', '$$categoryId'] } } },
                        { $project: { _id: 1 } },
                    ],
                    as: 'products',
                },
            },
            { $addFields: { productCount: { $size: '$products' } } },
            { $project: { products: 0 } },
            { $sort: { name: 1 } },
        ]);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: categories,
        };
    }

    // the categories ordered the most , one order counts once per category , cancelled orders do not count
    // ties go to the bigger total quantity ordered , order and user ids never leave this method
    async findTrending(limit = 6) {
        const trending = await this.orderModel.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    pipeline: [{ $project: { category: 1 } }],
                    as: 'product',
                },
            },
            // a deleted product has no match , so it drops out here
            { $unwind: '$product' },
            { $group: { _id: { order: '$_id', category: '$product.category' }, quantity: { $sum: '$items.quantity' } } },
            { $group: { _id: '$_id.category', orderCount: { $sum: 1 }, quantity: { $sum: '$quantity' } } },
            { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
            // a deleted category drops out too
            { $unwind: '$category' },
            { $sort: { orderCount: -1, quantity: -1, _id: 1 } },
            { $limit: limit },
            {
                $project: {
                    _id: 1,
                    name: '$category.name',
                    image: '$category.image',
                    coverImage: { $ifNull: ['$category.coverImage', ''] },
                    description: { $ifNull: ['$category.description', ''] },
                    orderCount: 1,
                },
            },
        ]);

        // not enough orders yet , fill up with the categories that have the most products
        if (trending.length < limit) {
            const chosen = trending.map((category: any) => category._id);
            const extra = await this.categoryModel.aggregate([
                { $match: { _id: { $nin: chosen } } },
                {
                    $lookup: {
                        from: 'products',
                        let: { categoryId: '$_id' },
                        pipeline: [
                            { $match: { $expr: { $eq: ['$category', '$$categoryId'] } } },
                            { $project: { _id: 1 } },
                        ],
                        as: 'products',
                    },
                },
                { $addFields: { productCount: { $size: '$products' } } },
                { $sort: { productCount: -1, name: 1 } },
                { $limit: limit - trending.length },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        image: 1,
                        coverImage: { $ifNull: ['$coverImage', ''] },
                        description: { $ifNull: ['$description', ''] },
                        orderCount: { $literal: 0 },
                    },
                },
            ]);
            trending.push(...extra);
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: trending,
        };
    }

    async findOne(id: string) {
        const category = await this.categoryModel.findById(id);
        if (!category) {
            throw new NotFoundException('Category not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: category,
        };
    }

    async createCategory(dto: createCategoryDto) {
        try {
            const category = await this.categoryModel.create(dto);
            return {
                success: true,
                statusCode: HttpStatus.CREATED,
                data: category,
                message: 'created successfully',
            };
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('Category with this name already exists');
            }
            throw err;
        }
    }

    async updateCategory(id: string, dto: updateCategoryDto) {
        const found = await this.categoryModel.findById(id);
        if (!found) {
            throw new NotFoundException('Category not found');
        }

        let category;
        try {
            category = await this.categoryModel.findByIdAndUpdate(id, dto, {returnDocument: 'after', runValidators: true});
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('Category with this name already exists');
            }
            throw err;
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: category,
            message: 'updated successfully',
        };
    }

    async deleteCategory(id: string) {
        const category = await this.categoryModel.findById(id);
        if (!category) {
            throw new NotFoundException('Category not found');
        }

        const productCount = await this.productModel.countDocuments({ category: category._id });
        if (productCount > 0) {
            throw new ConflictException('Category still has products');
        }

        await this.categoryModel.findByIdAndDelete(id);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: category,
            message: 'deleted successfully',
        };
    }
}
