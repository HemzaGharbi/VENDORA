import type { User } from '@prisma/client';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from 'src/common/decorator/roles.decorator';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { toProfileResponseDto } from './auth.mapper';
import type { Request } from 'express';

@Controller('/auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('/register')
  register(@Body() dto: RegisterDto) {
    return this.service.register(dto);
  }

  @Post('/login')
  async login(@Body() dto: LoginDto) {
    return await this.service.login(dto);
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: User) {
    return toProfileResponseDto(user);
  }

  @Get('/admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  adminOnly(@CurrentUser() user: User) {
    return user;
  }

  @Post('/logout')
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: Request) {
    const token = req.headers.authorization?.split(' ')[1];
    return this.service.logout(token!);
  }
}
