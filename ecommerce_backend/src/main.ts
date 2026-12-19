import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // the frontend on localhost or 127.0.0.1 with any port , no other site
  app.enableCors({ origin: /^http:\/\/(localhost|127\.0\.0\.1):\d+$/ });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
