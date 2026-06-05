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
import { ReviewService } from './review.service';
import { CreateReviewDto, UpdateReviewDto } from './review.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';

@Controller('/reviews')
export class ReviewController {
  constructor(private readonly service: ReviewService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: User, @Body() dto: CreateReviewDto) {
    return this.service.create(user.id, dto);
  }

  @Get('product/:productId')
  findByProduct(@Param('productId') productId: string) {
    return this.service.findByProduct(productId);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMyReviews(@CurrentUser() user: User) {
    return this.service.findByUser(user.id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.service.update(user.id, id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    const isAdmin = user.role === 'ADMIN';
    return this.service.remove(user.id, id, isAdmin);
  }
}
