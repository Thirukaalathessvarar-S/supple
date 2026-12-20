import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Review } from './schema/review.schema.js';
import { Product } from '../product/schema/product.schema.js';
import { User } from '../user/schema/user.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { createReviewDto } from './dto/createReview.dto.js';
import { updateReviewDto } from './dto/updateReview.dto.js';
import { checkOwner } from '../common/utils/checkOwner.js';
import { NotificationService } from '../notification/notification.service.js';

@Injectable()
export class ReviewService {
    constructor(
        @InjectModel(Review.name) private reviewModel: any,
        @InjectModel(Product.name) private productModel: any,
        @InjectModel(User.name) private userModel: any,
        @InjectModel(Order.name) private orderModel: any,
        private notificationService: NotificationService,
    ) {}

    // a buyer is someone who received the product : a delivered order that has it
    private async hasBought(userId: string | undefined, productId: string) {
        // an old review with no user must not match every user's orders
        if (!userId) {
            return false;
        }
        const order = await this.orderModel.exists({ user: userId, status: 'delivered', 'items.product': productId });
        return order !== null;
    }

    async findAll() {
        const reviews = await this.reviewModel.find();
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: reviews,
        };
    }

    // the three newest approved reviews , without the email or the user , old reviews with no status count as approved
    // the home page reviews : shown ones , 4 stars and up , with words , buyers first , with the product they are about
    async findLatest() {
        const reviews = await this.reviewModel.aggregate([
            { $match: { status: { $nin: ['pending', 'rejected'] }, rating: { $gte: 4 }, comment: { $nin: ['', null] } } },
            { $sort: { verified: -1, createdAt: -1 } },
            { $limit: 3 },
            { $lookup: { from: 'products', localField: 'productId', foreignField: '_id', as: 'product', pipeline: [{ $project: { title: 1, slug: 1, image: { $arrayElemAt: ['$images', 0] } } }] } },
            { $unwind: '$product' },
            { $project: { reviewerEmail: 0, user: 0 } },
        ]);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: reviews,
        };
    }

    async findOne(id: string) {
        const review = await this.reviewModel.findById(id);
        if (!review) {
            throw new NotFoundException('Review not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: review,
        };
    }

    async createReview(dto: createReviewDto, currentUser: { userId: string; role: string }) {
        const product = await this.productModel.findById(dto.productId);
        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // the name and email always come from the signed in account , so nobody can review as someone else
        const author = await this.userModel.findById(currentUser.userId);
        if (!author) {
            throw new NotFoundException('User not found');
        }

        // one review per shopper per product , so one account can not stack the rating
        if (await this.reviewModel.exists({ user: currentUser.userId, productId: dto.productId })) {
            throw new ConflictException('You have already reviewed this product');
        }

        const verified = await this.hasBought(currentUser.userId, dto.productId);

        let review;
        try {
            review = await this.reviewModel.create({ ...dto, reviewerName: author.name, reviewerEmail: author.email, user: currentUser.userId, verified });
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('You have already reviewed this product');
            }
            throw err;
        }

        // a failed notification never fails the review
        await this.notificationService.create({ type: 'review', review: review._id, user: currentUser.userId, message: `${author.name} reviewed ${product.title} (${dto.rating}★)` }).catch(() => {});

        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: review,
            message: 'review submitted , pending approval',
        };
    }

    async updateReview(id: string, dto: updateReviewDto, currentUser: { userId: string; role: string }) {
        const found = await this.reviewModel.findById(id);
        if (!found) {
            throw new NotFoundException('Review not found');
        }
        checkOwner(currentUser, found.user?.toString());

        // checked again on the writer's orders (not an editing admin's) , the order may have arrived since
        const verified = await this.hasBought(found.user?.toString(), found.productId.toString());

        // an edited review goes back to the admin , so an approved review can't be rewritten unseen
        const update = currentUser.role === 'admin' ? { ...dto, verified } : { ...dto, status: 'pending', verified };
        const review = await this.reviewModel.findByIdAndUpdate(id, update, {returnDocument: 'after'});
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: review,
            message: 'updated successfully',
        };
    }

    async updateManyStatus(ids: string[], status: 'approved' | 'rejected') {
        const result = await this.reviewModel.updateMany({ _id: { $in: ids } }, { status });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { updated: result.modifiedCount },
            message: 'status updated',
        };
    }

    async updateStatus(id: string, status: 'approved' | 'rejected') {
        const review = await this.reviewModel.findByIdAndUpdate(id, { status }, {returnDocument: 'after'});
        if (!review) {
            throw new NotFoundException('Review not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: review,
            message: 'status updated',
        };
    }

    async deleteReview(id: string, currentUser: { userId: string; role: string }) {
        const found = await this.reviewModel.findById(id);
        if (!found) {
            throw new NotFoundException('Review not found');
        }
        checkOwner(currentUser, found.user?.toString());

        const review = await this.reviewModel.findByIdAndDelete(id);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: review,
            message: 'deleted successfully',
        };
    }
}
