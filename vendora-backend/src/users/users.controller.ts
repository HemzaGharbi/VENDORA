import type { User } from '@prisma/client';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ChangePasswordDto, UpdateUserDto } from './user.dto';
import { toUserResponseDto } from './user.mapper';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';
import { UserService } from './users.service';

@Controller('/users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly service: UserService) {}

  // ADMIN only
  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async findAll() {
    const users = await this.service.findAll();
    return users.map(toUserResponseDto);
  }

  // ADMIN only
  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async findOne(@Param('id') id: string) {
    const user = await this.service.findOne(id);
    return toUserResponseDto(user);
  }

  @Patch('/me')
  async update(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    const updated = await this.service.update(user.id, dto);
    return toUserResponseDto(updated);
  }

  @Post('/me/change-password')
  changePassword(@CurrentUser() user: User, @Body() dto: ChangePasswordDto) {
    return this.service.changePassword(user.id, dto);
  }

  // ADMIN only
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
