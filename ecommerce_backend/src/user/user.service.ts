import { BadRequestException, ConflictException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { User } from './schema/user.schema.js';
import { updateUserDto } from './dto/updateUser.dto.js';
import { updateMyNameDto } from './dto/updateMyName.dto.js';
import { updateMyPasswordDto } from './dto/updateMyPassword.dto.js';
import { RefreshToken } from '../auth/schema/refresh-token.schema.js';
import { AuthService } from '../auth/auth.service.js';
import { hashPassword, verifyPassword } from '../common/utils/password.js';

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name) private userModel: any,
        @InjectModel(RefreshToken.name) private refreshTokenModel: any,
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
            message: 'Username updated',
        };
    }

    async updateMyPassword(userId: string, dto: updateMyPasswordDto) {
        // password is select:false
        const user = await this.userModel.findById(userId).select('+password');
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (await verifyPassword(dto.newPassword, user.password)) {
            throw new BadRequestException('New password must be different from the current one');
        }

        user.password = await hashPassword(dto.newPassword);
        await user.save();

        // signs out every device , then this device gets a fresh pair
        await this.refreshTokenModel.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
        const tokens = await this.authService.generateTokens(user);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: tokens,
            message: 'Password updated',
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
