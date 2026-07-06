import z from 'zod';
import { createZodDto } from 'nestjs-zod';

export const CreateVariantSchema = z.object({
  size: z.string().min(1),
  color: z.string().min(1),
  stock: z.coerce.number().int().min(0).default(0),
});

export const UpdateVariantSchema = CreateVariantSchema.partial();

export class CreateVariantDto extends createZodDto(CreateVariantSchema) {}
export class UpdateVariantDto extends createZodDto(UpdateVariantSchema) {}
