import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { User, UserSchema } from './schema/user.schema.js';
import { RefreshToken, RefreshTokenSchema } from '../auth/schema/refresh-token.schema.js';

@Module({
  imports: [
    // gives JwtService to JwtAuthGuard and AuthService to UserService
    AuthModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
