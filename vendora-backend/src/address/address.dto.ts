import z from 'zod';
import { createZodDto } from 'nestjs-zod';

export const CreateAddressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().min(1),
  isDefault: z.boolean().default(false),
});

export const UpdateAddressSchema = CreateAddressSchema.partial();

export class CreateAddressDto extends createZodDto(CreateAddressSchema) {}
export class UpdateAddressDto extends createZodDto(UpdateAddressSchema) {}
