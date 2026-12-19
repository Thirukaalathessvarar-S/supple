import { Module } from '@nestjs/common';
import { RefreshTokenController } from './refresh-token.controller.js';
import { RefreshTokenService } from './refresh-token.service.js';

@Module({
  controllers: [RefreshTokenController],
  providers: [RefreshTokenService]
})
export class RefreshTokenModule {}
