import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ShippingExperienceController } from './shipping-experience.controller.js';
import { ShippingExperienceService } from './shipping-experience.service.js';
import { ShippingExperience, ShippingExperienceSchema } from './schema/shipping-experience.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: ShippingExperience.name, schema: ShippingExperienceSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [ShippingExperienceController],
  providers: [ShippingExperienceService],
})
export class ShippingExperienceModule {}
