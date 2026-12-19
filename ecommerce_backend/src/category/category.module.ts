import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';
import { Category, CategorySchema } from './schema/category.schema.js';
import { Product, ProductSchema } from '../product/schema/product.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Product.name, schema: ProductSchema },
      // the trending categories are counted from orders
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  controllers: [CategoryController],
  providers: [CategoryService],
})
export class CategoryModule {}
