import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { TestimonialController } from './testimonial.controller.js';
import { TestimonialService } from './testimonial.service.js';
import { Testimonial, TestimonialSchema } from './schema/testimonial.schema.js';
import { User, UserSchema } from '../user/schema/user.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard
    AuthModule,
    MongooseModule.forFeature([
      { name: Testimonial.name, schema: TestimonialSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [TestimonialController],
  providers: [TestimonialService]
})
export class TestimonialModule {}
