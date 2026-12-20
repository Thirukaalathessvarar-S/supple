import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { User, UserSchema } from './schema/user.schema.js';
import { RefreshToken, RefreshTokenSchema } from '../auth/schema/refresh-token.schema.js';
import { PasswordResetToken, PasswordResetTokenSchema } from '../auth/schema/password-reset-token.schema.js';
import { Order, OrderSchema } from '../order/schema/order.schema.js';
import { ReturnRequest, ReturnRequestSchema } from '../return-request/schema/return-request.schema.js';
import { Address, AddressSchema } from '../address/schema/address.schema.js';
import { Cart, CartSchema } from '../cart/schema/cart.schema.js';
import { Wishlist, WishlistSchema } from '../wishlist/schema/wishlist.schema.js';
import { StockAlert, StockAlertSchema } from '../shopper-notification/schema/stockAlert.schema.js';
import { ShopperNotification, ShopperNotificationSchema } from '../shopper-notification/schema/shopperNotification.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard and AuthService to UserService
    AuthModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      // the shopper's own data , removed when they delete their account
      { name: PasswordResetToken.name, schema: PasswordResetTokenSchema },
      { name: Order.name, schema: OrderSchema },
      { name: ReturnRequest.name, schema: ReturnRequestSchema },
      { name: Address.name, schema: AddressSchema },
      { name: Cart.name, schema: CartSchema },
      { name: Wishlist.name, schema: WishlistSchema },
      { name: StockAlert.name, schema: StockAlertSchema },
      { name: ShopperNotification.name, schema: ShopperNotificationSchema },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
