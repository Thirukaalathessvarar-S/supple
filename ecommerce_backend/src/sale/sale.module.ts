import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { SaleController } from './sale.controller.js';
import { SaleService } from './sale.service.js';
import { Sale, SaleSchema } from './schema/sale.schema.js';

@Module({
  imports: [
    // gives JwtService to AdminGuard
    AuthModule,
    MongooseModule.forFeature([{ name: Sale.name, schema: SaleSchema }]),
  ],
  controllers: [SaleController],
  providers: [SaleService]
})
export class SaleModule {}
