import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ShowcaseController } from './showcase.controller.js';
import { ShowcaseService } from './showcase.service.js';
import { Showcase, ShowcaseSchema } from './schema/showcase.schema.js';
import { Product, ProductSchema } from '../product/schema/product.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: Showcase.name, schema: ShowcaseSchema },
      // a tile that opens one product shows its price
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [ShowcaseController],
  providers: [ShowcaseService]
})
export class ShowcaseModule {}
