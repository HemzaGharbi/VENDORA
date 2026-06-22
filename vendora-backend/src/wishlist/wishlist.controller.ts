import type { User } from '@prisma/client';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AddToWishlistDto } from './wishlist.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';

@Controller('/wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly service: WishlistService) {}

  @Get()
  getWishlist(@CurrentUser() user: User) {
    return this.service.getWishlist(user.id);
  }

  @Post()
  addToWishlist(@CurrentUser() user: User, @Body() dto: AddToWishlistDto) {
    return this.service.addToWishlist(user.id, dto);
  }

  @Delete(':productId')
  removeFromWishlist(
    @CurrentUser() user: User,
    @Param('productId') productId: string,
  ) {
    return this.service.removeFromWishlist(user.id, productId);
  }

  @Delete()
  clearWishlist(@CurrentUser() user: User) {
    return this.service.clearWishlist(user.id);
  }
}
