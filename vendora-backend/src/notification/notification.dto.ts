import z from 'zod';
import { createZodDto } from 'nestjs-zod';

export const CreateNotificationSchema = z.object({
  message: z.string().min(1),
  orderId: z.string().uuid().optional(),
});

export class CreateNotificationDto extends createZodDto(
  CreateNotificationSchema,
) {}
