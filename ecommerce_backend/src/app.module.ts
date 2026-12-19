import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LogMailTransport, MailModule, SmtpTransport } from '@nestjs/mail';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProductModule } from './product/product.module.js';
import { ReviewModule } from './review/review.module.js';
import { UserModule } from './user/user.module.js';
import { RefreshTokenModule } from './refresh-token/refresh-token.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoryModule } from './category/category.module.js';
import { CartModule } from './cart/cart.module.js';
import { OrderModule } from './order/order.module.js';
import { BannerModule } from './banner/banner.module.js';
import { AddressModule } from './address/address.module.js';
import { WishlistModule } from './wishlist/wishlist.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { PromoModule } from './promo/promo.module.js';
import { SettingModule } from './setting/setting.module.js';
import { SaleModule } from './sale/sale.module.js';
import { ShowcaseModule } from './showcase/showcase.module.js';
import { ShopperNotificationModule } from './shopper-notification/shopper-notification.module.js';
import { TestimonialModule } from './testimonial/testimonial.module.js';
import { ShippingExperienceModule } from './shipping-experience/shipping-experience.module.js';
import { ReturnRequestModule } from './return-request/return-request.module.js';
import { PincodeModule } from './pincode/pincode.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        dbName: config.get<string>('MONGODB_DB_NAME', 'ecommerce'),
      }),
    }),
    // "notify me" emails go out through gmail , without MAIL_USER / MAIL_PASS they are only logged
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const user = config.get<string>('MAIL_USER');
        const pass = config.get<string>('MAIL_PASS');
        return {
          transport: user && pass
            ? new SmtpTransport({ host: 'smtp.gmail.com', port: 587, auth: { user, pass } })
            : new LogMailTransport(),
          from: user ? `Shop <${user}>` : 'Shop <no-reply@localhost>',
        };
      },
    }),
    ProductModule,
    ReviewModule,
    UserModule,
    RefreshTokenModule,
    AuthModule,
    CategoryModule,
    CartModule,
    OrderModule,
    BannerModule,
    AddressModule,
    WishlistModule,
    NotificationModule,
    PromoModule,
    SettingModule,
    SaleModule,
    ShowcaseModule,
    ShopperNotificationModule,
    TestimonialModule,
    ShippingExperienceModule,
    ReturnRequestModule,
    PincodeModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}