import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { PincodeModule } from '../pincode/pincode.module.js';
import { AddressController } from './address.controller.js';
import { AddressService } from './address.service.js';
import { Address, AddressSchema } from './schema/address.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    // checks the pin code and the state before an address is saved
    PincodeModule,
    MongooseModule.forFeature([{ name: Address.name, schema: AddressSchema }]),
  ],
  controllers: [AddressController],
  providers: [AddressService],
})
export class AddressModule {}
