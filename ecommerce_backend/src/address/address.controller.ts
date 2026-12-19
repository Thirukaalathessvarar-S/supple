import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AddressService } from './address.service.js';
import { createAddressDto, createAddressSchema } from './dto/createAddress.dto.js';
import { updateAddressDto, updateAddressSchema } from './dto/updateAddress.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

// saved addresses always belong to the logged in user , req.user is { userId, role } from JwtAuthGuard
@UseGuards(JwtAuthGuard)
@Controller('address')
export class AddressController {
    constructor(private addressService: AddressService) {}

    @Get()
    findAll(@Req() req: any) {
        return this.addressService.findAll(req.user.userId);
    }

    @Post()
    create(@Body({ schema: createAddressSchema }) dto: createAddressDto, @Req() req: any) {
        return this.addressService.create(req.user.userId, dto);
    }

    @Put(':id/default')
    setDefault(@Param('id', { schema: idSchema }) id: string, @Req() req: any) {
        return this.addressService.setDefault(req.user.userId, id);
    }

    @Put(':id')
    update(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateAddressSchema }) dto: updateAddressDto, @Req() req: any) {
        return this.addressService.update(req.user.userId, id, dto);
    }

    @Delete(':id')
    remove(@Param('id', { schema: idSchema }) id: string, @Req() req: any) {
        return this.addressService.remove(req.user.userId, id);
    }
}
