import { User } from '@prisma/client';
import { UserResponseDto } from './user.dto';

export const toUserResponseDto = (user: User): UserResponseDto => {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone.toString(),
    role: user.role,
    createdAt: user.createdAt,
  };
};
