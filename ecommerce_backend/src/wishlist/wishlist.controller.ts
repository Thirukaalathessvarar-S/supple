import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { WishlistService } from './wishlist.service.js';
import { addWishlistItemDto, addWishlistItemSchema } from './dto/addWishlistItem.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

// the wishlist always belongs to the logged in user , req.user is { userId, role } from JwtAuthGuard
@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
    constructor(private wishlistService: WishlistService) {}

    @Get()
    getWishlist(@Req() req: any) {
        return this.wishlistService.getWishlist(req.user.userId);
    }

    @Post()
    addItem(@Body({ schema: addWishlistItemSchema }) dto: addWishlistItemDto, @Req() req: any) {
        return this.wishlistService.addItem(req.user.userId, dto.productId);
    }

    @Delete(':productId')
    removeItem(@Param('productId' , {schema:idSchema}) productId: string, @Req() req: any) {
        return this.wishlistService.removeItem(req.user.userId, productId);
    }
}
