import { Module } from '@nestjs/common';
import { Product, ProductSchema } from '../product/schema/product.schema.js';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { BannerController } from './banner.controller.js';
import { BannerService } from './banner.service.js';
import { Banner, BannerSchema } from './schema/banner.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: Banner.name, schema: BannerSchema },
      // a banner that opens one product shows its price
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [BannerController],
  providers: [BannerService]
})
export class BannerModule {}
