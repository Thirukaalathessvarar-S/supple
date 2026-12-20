import { BadRequestException, ConflictException, ForbiddenException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';
import { randomBytes, randomUUID } from 'node:crypto';
import { User } from '../user/schema/user.schema.js';
import { RefreshToken } from './schema/refresh-token.schema.js';
import { PasswordResetToken } from './schema/password-reset-token.schema.js';
import { createUserDto } from '../user/dto/createUser.dto.js';
import { loginDto } from './dto/login.dto.js';
import { logoutDto } from './dto/logout.dto.js';
import { refreshDto } from './dto/refresh.dto.js';
import { forgotPasswordDto } from './dto/forgotPassword.dto.js';
import { resetPasswordDto } from './dto/resetPassword.dto.js';
import { resetPasswordEmail } from '../mail/ResetPasswordEmail.js';
import { passwordChangedEmail } from '../mail/PasswordChangedEmail.js';
import { hashPassword, hashToken, verifyPassword } from '../common/utils/password.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: any,
        @InjectModel(RefreshToken.name) private refreshTokenModel: any,
        @InjectModel(PasswordResetToken.name) private passwordResetTokenModel: any,
        private jwtService: JwtService,
        private config: ConfigService,
        private mailer: Mailer,
    ) {}

    async register(dto: createUserDto) {
        const existingUser = await this.userModel.findOne({ email: dto.email });
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        let created;
        try {
            created = await this.userModel.create({name: dto.name,email: dto.email,password: await hashPassword(dto.password),});
        }
        catch(err){
            if(err instanceof Error && 'code' in err && err.code === 11000){
                throw new ConflictException('User with this email already exists');
            }
            throw err;
        }

        const user = created.toObject();
        delete user.password;

        const tokens = await this.generateTokens(user);
        return {
            success: true,
            statusCode: HttpStatus.CREATED,
            data: {user,...tokens,},
            message: 'registered successfully',
        };
    }

    async login(dto: loginDto) {
        const found = await this.userModel.findOne({ email: dto.email }).select('+password');

        if (!found || !(await verifyPassword(dto.password, found.password))) {
            throw new UnauthorizedException('Email or password is incorrect');
        }

        const user = found.toObject();
        delete user.password;

        const tokens = await this.generateTokens(user);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: {user,...tokens,},
            message: 'logged in successfully',
        };
    }

    async adminLogin(dto: loginDto) {
        const found = await this.userModel.findOne({ email: dto.email }).select('+password');

        if (!found || !(await verifyPassword(dto.password, found.password))) {
            throw new UnauthorizedException('Email or password is incorrect');
        }

        // role comes from the database, not from the request
        if (found.role !== 'admin') {
            throw new ForbiddenException('Admins only');
        }

        const user = found.toObject();
        delete user.password;

        const tokens = await this.generateTokens(user);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: {user,...tokens,},
            message: 'admin logged in successfully',
        };
    }

    async refresh(dto: refreshDto) {
        const userId = await this.getUserIdFromRefreshToken(dto.refreshToken);
        const savedToken = await this.refreshTokenModel.findOne({
            tokenHash: hashToken(dto.refreshToken),
            user: userId,
        });
        if (!savedToken) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        if (savedToken.revokedAt) {
            throw new UnauthorizedException('Invalid refresh token');
        }
        savedToken.revokedAt = new Date();
        await savedToken.save();

        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        // new access and refresh token
        const tokens = await this.generateTokens(user);
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: tokens,
            message: 'token refreshed successfully',
        };
    }

    async logout(dto: logoutDto) {
        const userId = await this.getUserIdFromRefreshToken(dto.refreshToken);
        await this.refreshTokenModel.updateOne(
            { tokenHash: hashToken(dto.refreshToken), user: userId },
            { revokedAt: new Date() },
        );
        return {
            success: true,
            statusCode: HttpStatus.OK,
            message: 'logged out successfully',
        };
    }

    private async getUserIdFromRefreshToken(refreshToken: string) {
        try {
            const data = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
            });
            return data.userId;
        }
        catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    // also used by UserService after a password change
    async generateTokens(user: { _id: any; role: string }) {
        const userId = user._id.toString();
        const accessToken = await this.jwtService.signAsync({ userId: userId, role: user.role });
        const refreshToken = await this.jwtService.signAsync(
            { userId: userId, tokenId: randomUUID() },
            {
                secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
                expiresIn: `7d`,
            },
        );

        await this.refreshTokenModel.create({
            user: user._id,
            tokenHash: hashToken(refreshToken),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        return { accessToken, refreshToken };
    }

    // always the same answer , so the form can not be used to find out which emails have an account
    async forgotPassword(dto: forgotPasswordDto, role: 'user' | 'admin' = 'user') {
        const user = await this.userModel.findOne({ email: dto.email, role }).select('name email');
        // a second ask within a minute is ignored , so one inbox can not be flooded
        const recent = user ? await this.passwordResetTokenModel.exists({ user: user._id, createdAt: { $gt: new Date(Date.now() - 60 * 1000) } }) : null;
        if (user && !recent) {
            // only the newest link works , the link itself is never saved , only its hash
            const token = randomBytes(32).toString('hex');
            await this.passwordResetTokenModel.deleteMany({ user: user._id });
            await this.passwordResetTokenModel.create({ user: user._id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 15 * 60 * 1000) });
            // not awaited , the answer should not wait on gmail
            void this.emailResetLink(user, token, role === 'admin');
        }
        return {
            success: true,
            statusCode: HttpStatus.OK,
            message: 'If an account exists for this email, we have sent a link to reset the password',
        };
    }

    async resetPassword(dto: resetPasswordDto) {
        // found and removed in one step , so a link can only be used once
        const saved = await this.passwordResetTokenModel.findOneAndDelete({ tokenHash: hashToken(dto.token), expiresAt: { $gt: new Date() } });
        if (!saved) {
            throw new BadRequestException('This link is invalid or has expired');
        }
        await this.userModel.updateOne({ _id: saved.user }, { password: await hashPassword(dto.newPassword) });
        // signs out every device , the shopper logs in again with the new password
        await this.refreshTokenModel.updateMany({ user: saved.user, revokedAt: null }, { revokedAt: new Date() });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            message: 'password changed , please log in',
        };
    }

    // a failed email must never fail the request
    private async emailResetLink(user: { name: string; email: string }, token: string, isAdmin: boolean) {
        try {
            // an admin's link sends them back to the admin sign in once the password is changed
            const link = `${this.config.get<string>('SHOP_URL', 'http://localhost:5173')}/reset-password?token=${token}${isAdmin ? '&for=admin' : ''}`;
            const mail = await resetPasswordEmail(user.name, link);
            await this.mailer.send({ to: user.email, subject: mail.subject, html: mail.html });
        }
        catch {
            // the shopper can ask again
        }
    }

    // the link opens forgot password , so whoever did not make the change can take the account back
    async emailPasswordChanged(user: { name: string; email: string }) {
        try {
            const link = `${this.config.get<string>('SHOP_URL', 'http://localhost:5173')}/forgot-password`;
            const mail = await passwordChangedEmail(user.name, link);
            await this.mailer.send({ to: user.email, subject: mail.subject, html: mail.html });
        }
        catch {
            // a failed email must never fail the change
        }
    }
}
