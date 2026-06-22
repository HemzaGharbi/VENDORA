import z from 'zod';
import { createZodDto } from 'nestjs-zod';

export const AddToWishlistSchema = z.object({
  productId: z.string().uuid(),
});

export class AddToWishlistDto extends createZodDto(AddToWishlistSchema) {}
