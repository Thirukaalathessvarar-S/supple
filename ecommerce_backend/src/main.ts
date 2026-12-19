import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // localhost or 127.0.0.1 with any port for local dev , plus the deployed shop
  // from SHOP_URL and any extra comma separated sites in CORS_ORIGINS , no other site
  const extraOrigins = [process.env.SHOP_URL, ...(process.env.CORS_ORIGINS ?? '').split(',')]
    .map((origin) => origin?.trim().replace(/\/+$/, ''))
    .filter((origin): origin is string => !!origin);
  app.enableCors({ origin: [/^http:\/\/(localhost|127\.0\.0\.1):\d+$/, ...extraOrigins] });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
