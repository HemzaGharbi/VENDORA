import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { AddToWishlistDto } from './wishlist.dto';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  async getWishlist(userId: string) {
    return await this.prisma.wishlist.findMany({
      where: {
        userId,
        product: { isDeleted: false },
      },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addToWishlist(userId: string, dto: AddToWishlistDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    const existing = await this.prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId,
          productId: dto.productId,
        },
      },
    });
    if (existing) throw new ConflictException('Product already in wishlist');

    return this.prisma.wishlist.create({
      data: { userId, productId: dto.productId },
      include: { product: true },
    });
  }

  async removeFromWishlist(userId: string, productId: string) {
    const item = await this.prisma.wishlist.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });
    if (!item) throw new NotFoundException('Item not found in wishlist');

    await this.prisma.wishlist.delete({
      where: {
        userId_productId: { userId, productId },
      },
    });
    return { message: 'Removed from wishlist' };
  }

  async clearWishlist(userId: string) {
    await this.prisma.wishlist.deleteMany({ where: { userId } });
    return { message: 'Wishlist cleared' };
  }
}
