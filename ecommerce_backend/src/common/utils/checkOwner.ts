import { ForbiddenException } from '@nestjs/common';

export function checkOwner(currentUser: { userId: string; role: string }, ownerId?: string) {
    if (currentUser.role !== 'admin' && currentUser.userId !== ownerId) {
        throw new ForbiddenException('This is not available for your account');
    }
}
