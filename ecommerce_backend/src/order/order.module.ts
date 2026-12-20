import { Module } from '@nestjs/common';
import { Counter, CounterSchema } from './schema/counter.schema.js';
import { OrderLock, OrderLockSchema } from './schema/orderLock.schema.js';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { PincodeModule } from '../pincode/pincode.module.js';
import { PromoModule } from '../promo/promo.module.js';
import { SettingModule } from '../setting/setting.module.js';
import { ShopperNotificationModule } from '../shopper-notification/shopper-notification.module.js';
import { OrderController } from './order.controller.js';
import { OrderService } from './order.service.js';
import { RewardPointService } from './reward-point.service.js';
import { RewardPoint, RewardPointSchema } from './schema/rewardPoint.schema.js';
import { Order, OrderSchema } from './schema/order.schema.js';
import { Cart, CartSchema } from '../cart/schema/cart.schema.js';
import { Product , ProductSchema } from '../product/schema/product.schema.js';
import { User, UserSchema } from '../user/schema/user.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard and AdminGuard
    AuthModule,
    NotificationModule,
    PincodeModule,
    PromoModule,
    SettingModule,
    ShopperNotificationModule,
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Cart.name, schema: CartSchema },
      { name: Order.name, schema: OrderSchema },
      // the running short order number
      { name: Counter.name, schema: CounterSchema },
      // stops a second tap placing the same order twice
      { name: OrderLock.name, schema: OrderLockSchema },
      { name: RewardPoint.name, schema: RewardPointSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [OrderController],
  providers: [OrderService, RewardPointService],
  // the return module puts returned items back in stock and gives spent points back
  exports: [OrderService, RewardPointService],
})
export class OrderModule {}
