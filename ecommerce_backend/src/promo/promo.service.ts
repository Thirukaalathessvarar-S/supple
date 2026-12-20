import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { Promo } from './schema/promo.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { createPromoDto } from './dto/createPromo.dto.js';
import { updatePromoDto } from './dto/updatePromo.dto.js';
import { checkPromoRules } from './dto/promoFields.js';
import { round2 } from '../common/utils/round2.js';

// dates in a message are india time
const showDate = (date: Date) => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

@Injectable()
export class PromoService {
    constructor(
        @InjectModel(Promo.name) private promoModel: any,
        @InjectModel(Order.name) private orderModel: any,
    ) {}

    // each code comes with what it brought in , counted from orders that were not cancelled
    async findAll() {
        const promos = await this.promoModel.find().sort({ createdAt: -1 }).lean();
        const totals = await this.orderModel.aggregate([
            { $match: { promoCode: { $nin: ['', null] }, status: { $ne: 'cancelled' } } },
            { $group: { _id: '$promoCode', orders: { $sum: 1 }, revenue: { $sum: '$total' }, discountGiven: { $sum: '$discount' } } },
        ]);
        const byCode = new Map(totals.map((row: any) => [row._id, row]));
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: promos.map((promo: any) => {
                const row: any = byCode.get(promo.code);
                return { ...promo, orders: row?.orders ?? 0, revenue: Math.round((row?.revenue ?? 0) * 100) / 100, discountGiven: Math.round((row?.discountGiven ?? 0) * 100) / 100 };
            }),
        };
    }

    async createPromo(dto: createPromoDto) {
        try {
            // usedCount is never taken from the body
            const promo = await this.promoModel.create({ ...dto, usedCount: 0 });
            return {
                success: true,
                statusCode: HttpStatus.CREATED,
                data: promo,
                message: 'created successfully',
            };
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('A promo code with this code already exists');
            }
            throw err;
        }
    }

    async updatePromo(id: string, dto: updatePromoDto) {
        const found = await this.promoModel.findById(id);
        if (!found) {
            throw new NotFoundException('Promo code not found');
        }

        // the rules that mix fields run on the promo as it will be saved
        const message = checkPromoRules({ ...found.toObject(), ...dto });
        if (message !== '') {
            throw new BadRequestException(message);
        }

        let promo;
        try {
            promo = await this.promoModel.findByIdAndUpdate(id, dto, {returnDocument: 'after', runValidators: true});
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('A promo code with this code already exists');
            }
            throw err;
        }

        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: promo,
            message: 'updated successfully',
        };
    }

    async deletePromo(id: string) {
        const promo = await this.promoModel.findById(id);
        if (!promo) {
            throw new NotFoundException('Promo code not found');
        }
        if (promo.usedCount > 0) {
            throw new ConflictException('This code has been used , deactivate it instead');
        }

        await this.promoModel.findByIdAndDelete(id);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: promo,
            message: 'deleted successfully',
        };
    }

    // what the code takes off these items , the delivery fee is never part of it
    async check(code: string, userId: string, subtotal: number) {
        const promo = await this.promoModel.findOne({ code: code.trim().toUpperCase() });
        if (!promo) {
            throw new BadRequestException('This promo code does not exist');
        }
        if (!promo.isActive) {
            throw new BadRequestException('This promo code is not active');
        }
        const now = new Date();
        if (promo.startsAt && promo.startsAt > now) {
            throw new BadRequestException(`This promo code starts on ${showDate(promo.startsAt)}`);
        }
        if (promo.endsAt && promo.endsAt < now) {
            throw new BadRequestException('This promo code has ended');
        }
        if (subtotal < promo.minOrder) {
            const missing = round2(promo.minOrder - subtotal).toLocaleString('en-IN', { maximumFractionDigits: 0 });
            throw new BadRequestException(`Add ₹${missing} more to use this code`);
        }
        if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) {
            throw new BadRequestException('This promo code is no longer available');
        }
        // a cancelled order gives its use back
        const usedByUser = await this.orderModel.countDocuments({ user: userId, promoCode: promo.code, status: { $ne: 'cancelled' } });
        if (usedByUser >= promo.perUserLimit) {
            throw new BadRequestException('You have already used this code , try another one');
        }

        const discount = promo.type === 'percent'
            ? Math.min(Math.round(subtotal * promo.value / 100), promo.maxDiscount ?? Infinity)
            : Math.min(promo.value, subtotal);
        return { promo, discount: round2(discount) };
    }

    // one use is taken in one step , so two orders can't share the last use
    async take(promoId: any) {
        const promo = await this.promoModel.findOneAndUpdate(
            { _id: promoId, isActive: true, $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
            { $inc: { usedCount: 1 } },
        );
        return Boolean(promo);
    }

    // gives a use back , never below 0
    async release(code: string) {
        await this.promoModel.updateOne({ code, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
    }
}
