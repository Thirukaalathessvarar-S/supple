import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { openOrderStatuses } from '../common/utils/orderNumber.js';
import mongoose from 'mongoose';
import { User } from './schema/user.schema.js';
import { updateUserDto } from './dto/updateUser.dto.js';
import { updateMyNameDto } from './dto/updateMyName.dto.js';
import { updateMyPasswordDto } from './dto/updateMyPassword.dto.js';
import { deleteMeDto } from './dto/deleteMe.dto.js';
import { RefreshToken } from '../auth/schema/refresh-token.schema.js';
import { PasswordResetToken } from '../auth/schema/password-reset-token.schema.js';
import { Order } from '../order/schema/order.schema.js';
import { ReturnRequest } from '../return-request/schema/return-request.schema.js';
import { Address } from '../address/schema/address.schema.js';
import { Cart } from '../cart/schema/cart.schema.js';
import { Wishlist } from '../wishlist/schema/wishlist.schema.js';
import { StockAlert } from '../shopper-notification/schema/stockAlert.schema.js';
import { ShopperNotification } from '../shopper-notification/schema/shopperNotification.schema.js';
import { AuthService } from '../auth/auth.service.js';
import { hashPassword, verifyPassword } from '../common/utils/password.js';

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name) private userModel: any,
        @InjectModel(RefreshToken.name) private refreshTokenModel: any,
        @InjectModel(PasswordResetToken.name) private passwordResetTokenModel: any,
        @InjectModel(Order.name) private orderModel: any,
        @InjectModel(ReturnRequest.name) private returnModel: any,
        @InjectModel(Address.name) private addressModel: any,
        @InjectModel(Cart.name) private cartModel: any,
        @InjectModel(Wishlist.name) private wishlistModel: any,
        @InjectModel(StockAlert.name) private stockAlertModel: any,
        @InjectModel(ShopperNotification.name) private shopperNotificationModel: any,
        private authService: AuthService,
    ) {}

    async findAll() {
        const users = await this.userModel.find();
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: users,
        };
    }

    // shoppers only , newest first , each with their orders newest first and what they spent on orders that were not cancelled
    async findCustomers() {
        const users = await this.userModel.find({ role: { $ne: 'admin' } }).select('name email createdAt').sort({ createdAt: -1 }).lean();
        const orders = await this.orderModel.find({ user: { $in: users.map((user: any) => user._id) } }).select('user orderNumber total status createdAt items.quantity').sort({ createdAt: -1 }).lean();
        const byUser = new Map<string, any[]>();
        for (const order of orders) {
            const key = String(order.user);
            byUser.set(key, [...(byUser.get(key) ?? []), { _id: order._id, orderNumber: order.orderNumber, total: order.total, status: order.status, createdAt: order.createdAt, items: order.items.reduce((sum: number, item: any) => sum + item.quantity, 0) }]);
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: users.map((user: any) => {
                const list = byUser.get(String(user._id)) ?? [];
                const spent = list.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0);
                return { _id: user._id, name: user.name, email: user.email, joinedAt: user.createdAt, orderCount: list.length, spent: Math.round(spent * 100) / 100, lastOrderAt: list[0]?.createdAt ?? null, orders: list };
            }),
        };
    }

    async findOne(id: string) {
        const user = await this.userModel.findById(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: user,
        };
    }

    async updateUser(id: string, dto: updateUserDto) {
        const update = { ...dto };
        if (update.password) {
            update.password = await hashPassword(update.password);
        }

        let user;
        try {
            user = await this.userModel.findByIdAndUpdate(id, update, {returnDocument: 'after', runValidators: true});
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('User with this email already exists');
            }
            throw err;
        }
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: user,
            message: 'updated successfully',
        };
    }

    async updateMyName(userId: string, dto: updateMyNameDto) {
        let user;
        try {
            user = await this.userModel.findByIdAndUpdate(userId, { name: dto.name }, {returnDocument: 'after', runValidators: true});
        }
        catch(err){
            if(err instanceof mongoose.Error.ValidationError){
                throw new BadRequestException(err.message);
            }
            throw err;
        }
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: { name: user.name, email: user.email },
            message: 'Name updated',
        };
    }

    async updateMyPassword(userId: string, dto: updateMyPasswordDto) {
        // password is select:false
        const user = await this.userModel.findById(userId).select('+password');
        if (!user) {
            throw new NotFoundException('User not found');
        }
        // someone at an unlocked screen does not know the current password , so they can not lock the owner out
        if (!(await verifyPassword(dto.currentPassword, user.password))) {
            throw new BadRequestException('Current password is incorrect');
        }
        if (await verifyPassword(dto.newPassword, user.password)) {
            throw new BadRequestException('New password must be different from the current one');
        }

        user.password = await hashPassword(dto.newPassword);
        await user.save();

        // signs out every device , then this device gets a fresh pair
        await this.refreshTokenModel.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
        const tokens = await this.authService.generateTokens(user);
        // not awaited , the answer should not wait on gmail
        void this.authService.emailPasswordChanged(user);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: tokens,
            message: 'Password updated',
        };
    }

    // the shopper's right to be forgotten , orders stay for the store's tax records with no name on the account
    async deleteMe(userId: string, dto: deleteMeDto) {
        const user = await this.userModel.findById(userId).select('+password');
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (user.role !== 'user') {
            throw new BadRequestException('An admin account can not be deleted here');
        }
        if (!(await verifyPassword(dto.password, user.password))) {
            throw new BadRequestException('Password is incorrect');
        }
        // a parcel or a refund still on its way needs the account to reach the shopper
        const [openOrder, openReturn] = await Promise.all([
            this.orderModel.exists({ user: userId, status: { $in: openOrderStatuses } }),
            this.returnModel.exists({ user: userId, status: { $in: ['requested', 'approved', 'received'] } }),
        ]);
        if (openOrder || openReturn) {
            throw new BadRequestException('You have an order or return in progress. You can delete your account once it is finished');
        }
        await Promise.all([
            this.addressModel.deleteMany({ user: userId }),
            this.cartModel.deleteMany({ user: userId }),
            this.wishlistModel.deleteMany({ user: userId }),
            this.stockAlertModel.deleteMany({ user: userId }),
            this.shopperNotificationModel.deleteMany({ user: userId }),
            this.passwordResetTokenModel.deleteMany({ user: userId }),
            this.refreshTokenModel.deleteMany({ user: userId }),
        ]);
        await this.userModel.deleteOne({ _id: userId });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            message: 'your account was deleted',
        };
    }

    async deleteUser(id: string) {
        const user = await this.userModel.findByIdAndDelete(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: user,
            message: 'deleted successfully',
        };
    }
}
