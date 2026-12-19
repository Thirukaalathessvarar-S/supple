import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ShopperNotificationModule } from '../shopper-notification/shopper-notification.module.js';
import { ProductController } from './product.controller.js';
import { ProductService } from './product.service.js';
import { Product, ProductSchema } from './schema/product.schema.js';
import { Review, ReviewSchema } from '../review/schema/review.schema.js';
import { Category, CategorySchema } from '../category/schema/category.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    ShopperNotificationModule,
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Review.name, schema: ReviewSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
