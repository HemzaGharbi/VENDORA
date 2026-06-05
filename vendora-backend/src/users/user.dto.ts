import z from 'zod';
import { createZodDto } from 'nestjs-zod';
import { Role } from '@prisma/client';

export const UpdateUserSchema = z.object({
  email: z.string().email().optional(),
  phone: z.number().optional(),
  role: z.nativeEnum(Role).optional(),
});

export const ChangePasswordSchema = z.object({
  oldPassword: z.string().min(8),
  newPassword: z.string().min(8),
});

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
export class ChangePasswordDto extends createZodDto(ChangePasswordSchema) {}

export interface UserResponseDto {
  id: string;
  email: string;
  phone: string;
  role: string;
  createdAt: Date;
}
