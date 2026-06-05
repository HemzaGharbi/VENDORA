import z from 'zod';
import { createZodDto } from 'nestjs-zod';
import { Role } from '@prisma/client';

export const RegisterSchema = z.object({
  email: z.string().email(),
  phone: z.number(),
  password: z.string().min(8, 'Min password lenght is 8 symbols'),
  role: z.nativeEnum(Role).default(Role.USER),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Min password lenght is 8 symbols'),
});

export class RegisterDto extends createZodDto(RegisterSchema) {}
export class LoginDto extends createZodDto(LoginSchema) {}

export interface ProfileResponseDto {
  id: string;
  phone: string;
  email: string;
  role: string;
}
