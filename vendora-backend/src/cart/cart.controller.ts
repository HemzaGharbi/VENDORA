import type { User } from '@prisma/client';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto } from './cart.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';

@Controller('/cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly service: CartService) {}

  @Get()
  getCart(@CurrentUser() user: User) {
    return this.service.getCart(user.id);
  }

  @Post()
  addToCart(@CurrentUser() user: User, @Body() dto: AddToCartDto) {
    return this.service.addToCart(user.id, dto);
  }

  @Patch(':itemId')
  updateQuantity(
    @CurrentUser() user: User,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.service.updateQuantity(user.id, itemId, dto);
  }

  @Delete(':itemId')
  removeItem(@CurrentUser() user: User, @Param('itemId') itemId: string) {
    return this.service.removeItem(user.id, itemId);
  }

  @Delete('clear')
  clearCart(@CurrentUser() user: User) {
    return this.service.clearCart(user.id);
  }
}
