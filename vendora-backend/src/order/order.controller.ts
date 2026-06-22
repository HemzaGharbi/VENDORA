import type { User } from '@prisma/client';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';
import { OrderService } from './order.service';
import { UpdateOrderStatusDto } from './order.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(private readonly service: OrderService) {}

  @Post()
  createFromCart(
    @CurrentUser() user: User,
    @Body() body: { addressId: string },
  ) {
    return this.service.createFromCart(user.id, body.addressId);
  }

  @Get()
  getMyOrders(@CurrentUser() user: User) {
    return this.service.getMyOrders(user.id);
  }

  @Get(':id')
  getOrderById(@CurrentUser() user: User, @Param('id') id: string) {
    return this.service.getOrderById(user.id, id);
  }

  @Patch(':id/cancel')
  cancelOrder(@CurrentUser() user: User, @Param('id') id: string) {
    return this.service.cancelOrder(user.id, id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  getAllOrders() {
    return this.service.getAllOrders();
  }

  @Get('vendor/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  getVendorOrders(@CurrentUser() user: User) {
    return this.service.getVendorOrders(user.id);
  }

  @Patch('vendor/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  updateStatusByVendor(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.service.updateStatusByVendor(user.id, id, dto);
  }

  @Patch('admin/:id/status')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.service.updateStatus(id, dto);
  }
}
