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

    // the order service refuses cash on delivery above this , 0 means no limit
    async codLimit() {
        const setting = await this.findShop();
        return (setting.codLimit ?? 0) as number;
    }

    async getSetting() {
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: await this.findShop(),
        };
    }

    async updateSetting(dto: updateSettingDto) {
        // only the value that was sent changes
        const changes: { freeDeliveryFrom?: number; codLimit?: number } = {};
        if (dto.freeDeliveryFrom !== undefined) {
            changes.freeDeliveryFrom = dto.freeDeliveryFrom;
        }
        if (dto.codLimit !== undefined) {
            changes.codLimit = dto.codLimit;
        }
        const setting = await this.settingModel.findOneAndUpdate({ key: 'shop' }, { $set: changes }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
        return {
            success: true,
            statusCode: HttpStatus.OK,
            data: setting,
            message: 'settings saved',
        };
    }
}
