import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { SettingController } from './setting.controller.js';
import { SettingService } from './setting.service.js';
import { Setting, SettingSchema } from './schema/setting.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([{ name: Setting.name, schema: SettingSchema }]),
  ],
  controllers: [SettingController],
  providers: [SettingService],
  // the order module reads the free delivery amount
  exports: [SettingService],
})
export class SettingModule {}
