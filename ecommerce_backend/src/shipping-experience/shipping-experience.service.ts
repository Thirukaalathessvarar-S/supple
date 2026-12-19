import { BadRequestException, ConflictException, ForbiddenException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ShippingExperience } from './schema/shipping-experience.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { createShippingExperienceDto } from './dto/createShippingExperience.dto.js';

@Injectable()
export class ShippingExperienceService {
    constructor(
        @InjectModel(ShippingExperience.name) private shippingExperienceModel: any,
        @InjectModel(Order.name) private orderModel: any,
    ) {}

    // the orders this shopper already rated , the order page shows their stars filled
    async getMine(currentUser: { userId: string; role: string }) {
        const data = await this.shippingExperienceModel.find({ user: currentUser.userId }).select('order rating');
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: data,
        };
    }

    async createShippingExperience({ orderId, rating }: createShippingExperienceDto, currentUser: { userId: string; role: string }) {
        const order = await this.orderModel.findById(orderId);
        if (!order) {
            throw new NotFoundException('Order not found');
        }

        // only the shopper who placed the order can rate its shipping , an admin can not rate for them
        if (order.user?.toString() !== currentUser.userId) {
            throw new ForbiddenException('This is not available for your account');
        }

        if (order.status !== 'delivered') {
            throw new BadRequestException('Shipping can be rated after the order is delivered');
        }

        let data;
        try {
            data = await this.shippingExperienceModel.create({ user: currentUser.userId, order: orderId, rating });
        }
        catch (err) {
            // the unique index on order stops a second rating , even from two requests at the same moment
            if (err instanceof Error && 'code' in err && err.code === 11000) {
                throw new ConflictException('Shipping experience already shared for this order');
            }
            throw err;
        }
        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: data,
            message: 'thank you for your feedback',
        };
    }
}
