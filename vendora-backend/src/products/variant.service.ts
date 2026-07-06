import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateVariantDto, UpdateVariantDto } from './dto/variant.dto';

@Injectable()
export class VariantService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(productId: string) {
    return this.prisma.productVariant.findMany({
      where: { productId },
      orderBy: [{ size: 'asc' }, { color: 'asc' }],
    });
  }

  async create(productId: string, dto: CreateVariantDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    const existing = await this.prisma.productVariant.findUnique({
      where: {
        productId_size_color: { productId, size: dto.size, color: dto.color },
      },
    });
    if (existing) throw new ConflictException('Variant already exists');

    return this.prisma.productVariant.create({
      data: { productId, size: dto.size, color: dto.color, stock: dto.stock },
    });
  }

  async update(id: string, dto: UpdateVariantDto) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id },
    });
    if (!variant) throw new NotFoundException('Variant not found');
    return this.prisma.productVariant.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id },
    });
    if (!variant) throw new NotFoundException('Variant not found');
    await this.prisma.productVariant.delete({ where: { id } });
    return { message: 'Variant deleted successfully' };
  }

  // ✅ احذف كل الـ variants القديمة وحط الجديدة (للـ edit)
  async replaceAll(
    productId: string,
    variants: { size: string; color: string; stock: number }[],
  ) {
    await this.prisma.productVariant.deleteMany({ where: { productId } });
    if (variants.length === 0) return [];
    return this.prisma.productVariant.createMany({
      data: variants.map((v) => ({ ...v, productId })),
    });
  }

  async getTotalStock(productId: string): Promise<number> {
    const result = await this.prisma.productVariant.aggregate({
      where: { productId },
      _sum: { stock: true },
    });
    return result._sum.stock ?? 0;
  }
}
