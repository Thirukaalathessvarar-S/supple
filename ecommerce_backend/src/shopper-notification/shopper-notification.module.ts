import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ShopperNotificationController } from './shopper-notification.controller.js';
import { ShopperNotificationService } from './shopper-notification.service.js';
import { ShopperNotification, ShopperNotificationSchema } from './schema/shopperNotification.schema.js';
import { Wishlist, WishlistSchema } from '../wishlist/schema/wishlist.schema.js';
import { StockAlert, StockAlertSchema } from './schema/stockAlert.schema.js';
import { Product, ProductSchema } from '../product/schema/product.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: ShopperNotification.name, schema: ShopperNotificationSchema },
      { name: Wishlist.name, schema: WishlistSchema },
      { name: StockAlert.name, schema: StockAlertSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [ShopperNotificationController],
  providers: [ShopperNotificationService],
  exports: [ShopperNotificationService],
})
export class ShopperNotificationModule {}
