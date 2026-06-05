import z from 'zod';
import { createZodDto } from 'nestjs-zod';

export const CreateReviewSchema = z.object({
  productId: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export const UpdateReviewSchema = z.object({
  rating: z.number().min(1).max(5).optional(),
  comment: z.string().optional(),
});

export class CreateReviewDto extends createZodDto(CreateReviewSchema) {}
export class UpdateReviewDto extends createZodDto(UpdateReviewSchema) {}
