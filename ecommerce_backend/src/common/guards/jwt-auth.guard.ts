import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private jwtService: JwtService) {}

    async canActivate(context: ExecutionContext) {
        const request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        if (type !== 'Bearer' || !token) {
            throw new UnauthorizedException('Please login first');
        }

        // store returned user data in req object
        try {
            request.user = await this.jwtService.verifyAsync(token);
        }
        catch {
            throw new UnauthorizedException('Invalid or expired token');
        }

        return true;
    }
}
