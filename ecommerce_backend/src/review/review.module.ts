import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { ReviewController } from './review.controller.js';
import { ReviewService } from './review.service.js';
import { Review, ReviewSchema } from './schema/review.schema.js';
import { Product , ProductSchema } from '../product/schema/product.schema.js';
import { User, UserSchema } from '../user/schema/user.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    NotificationModule,
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Review.name, schema: ReviewSchema },
      { name: User.name, schema: UserSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
