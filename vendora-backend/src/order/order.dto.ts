import z from 'zod';
import { createZodDto } from 'nestjs-zod';
import { OrderStatus } from '@prisma/client';

export const UpdateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export class UpdateOrderStatusDto extends createZodDto(
  UpdateOrderStatusSchema,
) {}
