import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { UpdateOrderStatusDto } from './order.dto';
import { NotificationService } from 'src/notification/notification.service';

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notification: NotificationService,
  ) {}

  async createFromCart(userId: string, addressId: string) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new NotFoundException(
        'Shipping address not found or access denied',
      );
    }

    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const deletedItems = cart.items.filter((item) => item.product.isDeleted);
    if (deletedItems.length > 0) {
      const titles = deletedItems.map((item) => item.product.title).join(', ');
      throw new BadRequestException(
        `The following items are no longer available and must be removed from your cart: ${titles}`,
      );
    }

    const totalPrice = cart.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    const order = await this.prisma.$transaction(async (tx) => {
      for (const item of cart.items) {
        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
          });
          if (!variant || variant.stock < item.quantity) {
            throw new BadRequestException(
              `Not enough stock for ${item.product.title} (${item.variant?.size} - ${item.variant?.color})`,
            );
          }
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        } else {
          const dbProduct = await tx.product.findUnique({
            where: { id: item.productId },
          });
          if (
            !dbProduct ||
            dbProduct.isDeleted ||
            dbProduct.stock < item.quantity
          ) {
            throw new BadRequestException(
              `Not enough stock for ${item.product.title}`,
            );
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      const createdOrder = await tx.order.create({
        data: {
          userId,
          addressId,
          totalPrice,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
              variantId: item.variantId ?? null,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
              variant: true,
            },
          },
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return createdOrder;
    });

    await this.notifyVendors(order);

    return order;
  }

  private async notifyVendors(order: {
    id: string;
    items: {
      quantity: number;
      price: number;
      product: { title: string; vendorId: string };
      variant?: { size: string; color: string } | null;
    }[];
  }) {
    const vendorIds = [
      ...new Set(order.items.map((item) => item.product.vendorId)),
    ];

    for (const vendorId of vendorIds) {
      const vendorItems = order.items.filter(
        (item) => item.product.vendorId === vendorId,
      );

      const total = vendorItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const itemsList = vendorItems
        .map((item) => {
          const variantInfo = item.variant
            ? ` (${item.variant.size} - ${item.variant.color})`
            : '';
          return `${item.product.title}${variantInfo} x${item.quantity}`;
        })
        .join(', ');

      const message = `New order received: ${itemsList} — Total: $${total.toFixed(2)}`;

      await this.notification.create(vendorId, message, order.id);
    }
  }

  async getMyOrders(userId: string) {
    return await this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getVendorOrders(vendorId: string) {
    const orders = await this.prisma.order.findMany({
      where: {
        items: {
          some: {
            product: { vendorId },
          },
        },
      },
      include: {
        user: { select: { id: true, email: true, phone: true } },
        items: {
          where: {
            product: { vendorId },
          },
          include: {
            product: true,
            variant: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => ({
      ...order,
      user: {
        ...order.user,
        phone: order.user.phone.toString(),
      },
    }));
  }

  async getAllOrders() {
    return await this.prisma.order.findMany({
      include: {
        user: true,
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');

    if (dto.status === 'CANCELLED' && order.status !== 'CANCELLED') {
      return await this.prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
        return await tx.order.update({
          where: { id: orderId },
          data: { status: 'CANCELLED' },
        });
      });
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: dto.status },
    });
  }

  async updateStatusByVendor(
    vendorId: string,
    orderId: string,
    dto: UpdateOrderStatusDto,
  ) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        items: {
          some: {
            product: { vendorId },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(
        'Order not found or you do not have access to it',
      );
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: dto.status },
    });
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');

    if (order.status !== 'PENDING') {
      throw new BadRequestException('Only pending orders can be cancelled');
    }

    return await this.prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        } else {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return await tx.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' },
      });
    });
  }
}
