import bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';

export function hashPassword(password: string) {
    return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, saved: string) {
    return bcrypt.compare(password, saved);
}

export function hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
}
