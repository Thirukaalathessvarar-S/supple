import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { SettingService } from './setting.service.js';
import { updateSettingDto, updateSettingSchema } from './dto/updateSetting.dto.js';
import { AdminGuard } from '../common/guards/admin.guard.js';

@Controller('setting')
export class SettingController {
    constructor(private settingService: SettingService) {}

    // checkout reads the free delivery amount , so shoppers can ask too
    @Get()
    getSetting() {
        return this.settingService.getSetting();
    }

    @UseGuards(AdminGuard)
    @Put()
    updateSetting(@Body({ schema: updateSettingSchema }) dto: updateSettingDto) {
        return this.settingService.updateSetting(dto);
    }
}
