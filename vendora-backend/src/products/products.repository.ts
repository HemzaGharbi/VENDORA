import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from '@prisma/client';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';

@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createProductDto: CreateProductDto,
    vendorId: string,
  ): Promise<Product> {
    return this.prisma.product.create({
      data: {
        title: createProductDto.title,
        description: createProductDto.description || '',
        price: Number(createProductDto.price),
        stock: Number(createProductDto.stock) || 0,
        images: createProductDto.images,
        categoryId: createProductDto.categoryId,
        vendorId: vendorId,
      },
      include: {
        category: true,
      },
    });
  }

  async findAll(query: GetProductsQueryDto) {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      type,
      page = 1,
      limit = 15,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = { isDeleted: false };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) where.categoryId = categoryId;

    if (type && type !== 'ALL') where.type = type;

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    const [products, totalCount] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: { category: true, variants: true },

        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      meta: {
        totalItems: totalCount,
        itemCount: products.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
      },
    };
  }

  async findOne(id: string): Promise<Product | null> {
    return this.prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: { category: true, variants: true },
    });
  }

  async update(id: string, updateData: UpdateProductDto): Promise<Product> {
    const { images, categoryId, ...restData } = updateData;

    return this.prisma.product.update({
      where: { id },
      data: {
        ...restData,
        description:
          updateData.description !== undefined
            ? updateData.description
            : undefined,
        images: images ? { set: images } : undefined,
        category: categoryId ? { connect: { id: categoryId } } : undefined,
      },
    });
  }

  async delete(id: string): Promise<Product> {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id },
        data: { isDeleted: true },
      });

      await tx.cartItem.deleteMany({ where: { productId: id } });
      await tx.wishlist.deleteMany({ where: { productId: id } });

      return product;
    });
  }

  async getVendorProducts(vendorId: string) {
    return this.prisma.product.findMany({
      where: { vendorId, isDeleted: false },
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVendorMetrics(vendorId: string) {
    const orderItems = await this.prisma.orderItem.findMany({
      where: {
        product: { vendorId },
        order: { status: { not: 'CANCELLED' } },
      },
      include: {
        order: true,
        product: true,
      },
    });

    let totalRevenue = 0;
    let totalSold = 0;
    const uniqueOrderIds = new Set<string>();

    orderItems.forEach((item) => {
      totalRevenue += item.price * item.quantity;
      totalSold += item.quantity;
      if (
        item.order.status === 'PENDING' ||
        item.order.status === 'CONFIRMED'
      ) {
        uniqueOrderIds.add(item.orderId);
      }
    });

    const recentSales = orderItems
      .sort((a, b) => b.order.createdAt.getTime() - a.order.createdAt.getTime())
      .slice(0, 5)
      .map((item) => ({
        orderId: item.orderId,
        productTitle: item.product.title,
        quantity: item.quantity,
        price: item.price,
        status: item.order.status,
        createdAt: item.order.createdAt,
      }));

    return {
      metrics: {
        totalRevenue,
        totalProductsSold: totalSold,
        pendingOrders: uniqueOrderIds.size,
      },
      recentSales,
    };
  }
}
