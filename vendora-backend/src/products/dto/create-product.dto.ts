import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const CreateProductSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty'),
  description: z.string().optional(),
  price: z.coerce.number().positive('Price must be positive'),
  stock: z.coerce.number().int().default(0),
  images: z.array(z.string()).default([]),
  categoryId: z.string().uuid('Invalid category ID'),
});

export class CreateProductDto extends createZodDto(CreateProductSchema) {}
