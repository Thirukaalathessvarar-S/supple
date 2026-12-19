import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PincodeController } from './pincode.controller.js';
import { PincodeService } from './pincode.service.js';
import { Pincode, PincodeSchema } from './schema/pincode.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Pincode.name, schema: PincodeSchema }])],
  controllers: [PincodeController],
  providers: [PincodeService],
  // the address and order checks will use the same lookup
  exports: [PincodeService],
})
export class PincodeModule {}
