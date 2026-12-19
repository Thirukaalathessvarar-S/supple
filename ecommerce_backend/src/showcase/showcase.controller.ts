import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ShowcaseService } from './showcase.service.js';
import { updateShowcaseDto, updateShowcaseSchema } from './dto/updateShowcase.dto.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('showcase')
export class ShowcaseController {
    constructor(private showcaseService: ShowcaseService) {}

    @Get()
    getShowcase() {
        return this.showcaseService.getShowcase();
    }

    @UseGuards(AdminGuard)
    @Put()
    updateShowcase(@Body({ schema: updateShowcaseSchema }) dto: updateShowcaseDto) {
        return this.showcaseService.updateShowcase(dto);
    }
}
