import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { PromoController } from './promo.controller.js';
import { PromoService } from './promo.service.js';
import { Promo, PromoSchema } from './schema/promo.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: Promo.name, schema: PromoSchema },
      // the uses per shopper are counted from orders
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [PromoController],
  providers: [PromoService],
  exports: [PromoService],
})
export class PromoModule {}
