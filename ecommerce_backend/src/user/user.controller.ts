import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { UserService } from './user.service.js';
import { updateUserDto, updateUserSchema } from './dto/updateUser.dto.js';
import { updateMyNameDto, updateMyNameSchema } from './dto/updateMyName.dto.js';
import { updateMyPasswordDto, updateMyPasswordSchema } from './dto/updateMyPassword.dto.js';
import { deleteMeDto, deleteMeSchema } from './dto/deleteMe.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { checkOwner } from '../common/utils/checkOwner.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

// new users sign up with POST /auth/register
@Controller('user')
export class UserController {
    constructor(private userService: UserService) {}

    @UseGuards(AdminGuard)
    @Get()
    getAll() {
        return this.userService.findAll();
    }

    // the admin customers page , each shopper with their orders , above :id
    @UseGuards(AdminGuard)
    @Get('customers')
    getCustomers() {
        return this.userService.findCustomers();
    }

    // req.user is the logged in user { userId, role }, set by JwtAuthGuard
    // the /me routes sit above :id , or "me" would be read as an id
    @UseGuards(JwtAuthGuard)
    @Put('me')
    updateMyName(@Body({ schema: updateMyNameSchema }) dto: updateMyNameDto, @Req() req: any) {
        return this.userService.updateMyName(req.user.userId, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Put('me/password')
    updateMyPassword(@Body({ schema: updateMyPasswordSchema }) dto: updateMyPasswordDto, @Req() req: any) {
        return this.userService.updateMyPassword(req.user.userId, dto);
    }

    // a post , because the password goes in the body and some proxies drop a delete's body
    @UseGuards(JwtAuthGuard)
    @Post('me/delete')
    deleteMe(@Body({ schema: deleteMeSchema }) dto: deleteMeDto, @Req() req: any) {
        return this.userService.deleteMe(req.user.userId, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    getById(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        checkOwner(req.user, id);
        return this.userService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id')
    updateUser(@Param('id' , {schema:idSchema}) id: string, @Body({ schema: updateUserSchema }) dto: updateUserDto, @Req() req: any) {
        checkOwner(req.user, id);
        return this.userService.updateUser(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    deleteById(@Param('id' , {schema:idSchema}) id: string, @Req() req: any) {
        checkOwner(req.user, id);
        return this.userService.deleteUser(id);
    }
}
