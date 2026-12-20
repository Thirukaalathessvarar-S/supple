import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { createUserDto, createUserSchema } from '../user/dto/createUser.dto.js';
import { loginDto, loginSchema } from './dto/login.dto.js';
import { logoutDto, logoutSchema } from './dto/logout.dto.js';
import { refreshDto, refreshSchema } from './dto/refresh.dto.js';
import { forgotPasswordDto, forgotPasswordSchema } from './dto/forgotPassword.dto.js';
import { resetPasswordDto, resetPasswordSchema } from './dto/resetPassword.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('register')
    register(@Body({ schema: createUserSchema }) dto: createUserDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body({ schema: loginSchema }) dto: loginDto) {
        return this.authService.login(dto);
    }

    // the only admin login: public, but the account must have the admin role
    @Post('admin/login')
    @HttpCode(HttpStatus.OK)
    adminLogin(@Body({ schema: loginSchema }) dto: loginDto) {
        return this.authService.adminLogin(dto);
    }

    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    refresh(@Body({ schema: refreshSchema }) dto: refreshDto) {
        return this.authService.refresh(dto);
    }

    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    forgotPassword(@Body({ schema: forgotPasswordSchema }) dto: forgotPasswordDto) {
        return this.authService.forgotPassword(dto);
    }

    // the same answer for any email , only an admin account gets a link , and it opens the admin sign in afterwards
    @Post('admin/forgot-password')
    @HttpCode(HttpStatus.OK)
    adminForgotPassword(@Body({ schema: forgotPasswordSchema }) dto: forgotPasswordDto) {
        return this.authService.forgotPassword(dto, 'admin');
    }

    @Post('reset-password')
    @HttpCode(HttpStatus.OK)
    resetPassword(@Body({ schema: resetPasswordSchema }) dto: resetPasswordDto) {
        return this.authService.resetPassword(dto);
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    logout(@Body({ schema: logoutSchema }) dto: logoutDto) {
        return this.authService.logout(dto);
    }
}
