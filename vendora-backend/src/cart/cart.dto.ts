import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export const AddToCartSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().min(1).default(1),
  variantId: z.string().min(1).optional(),
});

export const UpdateCartItemSchema = z.object({
  quantity: z.number().min(1),
});

export class AddToCartDto extends createZodDto(AddToCartSchema) {}
export class UpdateCartItemDto extends createZodDto(UpdateCartItemSchema) {}
