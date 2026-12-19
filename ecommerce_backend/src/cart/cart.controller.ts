import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { addCartItemDto, addCartItemSchema } from './dto/addCartItem.dto.js';
import { updateCartItemDto, updateCartItemSchema } from './dto/updateCartItem.dto.js';
import { idSchema } from '../common/schema/checkParameterId.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

// the cart always belongs to the logged in user , req.user is { userId, role } from JwtAuthGuard
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
    constructor(private cartService: CartService) {}

    @Get()
    getCart(@Req() req: any) {
        return this.cartService.getCart(req.user.userId);
    }

    @Post('items')
    addItem(@Body({ schema: addCartItemSchema }) dto: addCartItemDto, @Req() req: any) {
        return this.cartService.addItem(req.user.userId, dto);
    }

    @Put('items/:productId')
    updateItem(@Param('productId' , {schema:idSchema}) productId: string, @Body({ schema: updateCartItemSchema }) dto: updateCartItemDto, @Req() req: any) {
        return this.cartService.updateItem(req.user.userId, productId, dto.quantity);
    }

    @Delete('items/:productId')
    removeItem(@Param('productId' , {schema:idSchema}) productId: string, @Req() req: any) {
        return this.cartService.removeItem(req.user.userId, productId);
    }

    @Delete()
    clearCart(@Req() req: any) {
        return this.cartService.clearCart(req.user.userId);
    }
}
