import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { ShopperNotificationModule } from '../shopper-notification/shopper-notification.module.js';
import { OrderModule } from '../order/order.module.js';
import { ReturnRequestController } from './return-request.controller.js';
import { ReturnRequestService } from './return-request.service.js';
import { ReturnRequest, ReturnRequestSchema } from './schema/return-request.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';
import { User, UserSchema } from '../user/schema/user.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard and AdminGuard
    AuthModule,
    NotificationModule,
    // tells the shopper when the admin moves their return
    ShopperNotificationModule,
    // gives OrderService for putting items back in stock and RewardPointService for giving points back
    OrderModule,
    MongooseModule.forFeature([
      { name: ReturnRequest.name, schema: ReturnRequestSchema },
      { name: Order.name, schema: OrderSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [ReturnRequestController],
  providers: [ReturnRequestService],
})
export class ReturnRequestModule {}
