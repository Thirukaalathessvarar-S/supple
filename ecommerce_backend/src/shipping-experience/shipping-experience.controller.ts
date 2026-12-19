import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ShippingExperienceService } from './shipping-experience.service.js';
import { createShippingExperienceDto, createShippingExperienceSchema } from './dto/createShippingExperience.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@Controller('shipping-experience')
export class ShippingExperienceController {
    constructor(private shippingExperienceService: ShippingExperienceService) {}

    @UseGuards(JwtAuthGuard)
    @Get()
    getMine(@Req() req: any) {
        return this.shippingExperienceService.getMine(req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    postShippingExperience(@Body({ schema: createShippingExperienceSchema }) dto: createShippingExperienceDto, @Req() req: any) {
        return this.shippingExperienceService.createShippingExperience(dto, req.user);
    }
}
