import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { BannerService } from './banner.service.js';
import { createBannerDto, createBannerSchema } from './dto/createBanner.dto.js';
import { updateBannerDto, updateBannerSchema } from './dto/updateBanner.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('banner')
export class BannerController {
    constructor(private bannerService: BannerService) {}

    @Get()
    getBanner() {
        return this.bannerService.getBanner();
    }

    @UseGuards(AdminGuard)
    @Post()
    postBanner(@Body({ schema: createBannerSchema }) dto: createBannerDto) {
        return this.bannerService.postBanner(dto);
    }

    @UseGuards(AdminGuard)
    @Put(':id')
    updateBanner(@Param('id', { schema: idSchema }) id: string, @Body({ schema: updateBannerSchema }) dto: updateBannerDto) {
        return this.bannerService.updateBanner(id, dto);
    }

    @UseGuards(AdminGuard)
    @Delete(':id')
    deleteBanner(@Param('id', { schema: idSchema }) id: string) {
        return this.bannerService.deleteBanner(id);
    }
}
