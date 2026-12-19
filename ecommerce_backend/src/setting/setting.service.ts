import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Setting } from './schema/setting.schema.js';
import { updateSettingDto } from './dto/updateSetting.dto.js';

@Injectable()
export class SettingService {
    constructor(@InjectModel(Setting.name) private settingModel: any) {}

    // the record is made with its defaults the first time it is asked for
    private findShop() {
        return this.settingModel.findOneAndUpdate({ key: 'shop' }, { $setOnInsert: { key: 'shop' } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
    }

    // the order service reads the amount from here
    async freeDeliveryFrom() {
        const setting = await this.findShop();
        return setting.freeDeliveryFrom as number;
    }

    async getSetting() {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.findShop(),
        };
    }

    async updateSetting(dto: updateSettingDto) {
        const setting = await this.settingModel.findOneAndUpdate({ key: 'shop' }, { $set: { freeDeliveryFrom: dto.freeDeliveryFrom } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: setting,
            message: 'settings saved',
        };
    }
}
