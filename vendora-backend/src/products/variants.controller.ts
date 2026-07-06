import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { VariantService } from './variant.service';
import { CreateVariantDto, UpdateVariantDto } from './dto/variant.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guards';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import z from 'zod';
import { createZodDto } from 'nestjs-zod';

const ReplaceVariantsSchema = z.object({
  variants: z.array(
    z.object({
      size: z.string().min(1),
      color: z.string().min(1),
      stock: z.coerce.number().int().min(0),
    }),
  ),
});

class ReplaceVariantsDto extends createZodDto(ReplaceVariantsSchema) {}

@Controller('/products/:productId/variants')
export class VariantController {
  constructor(private readonly service: VariantService) {}

  @Get()
  findAll(@Param('productId') productId: string) {
    return this.service.findAll(productId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  create(@Param('productId') productId: string, @Body() dto: CreateVariantDto) {
    return this.service.create(productId, dto);
  }

  @Put('replace')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  replaceAll(
    @Param('productId') productId: string,
    @Body() dto: ReplaceVariantsDto,
  ) {
    return this.service.replaceAll(productId, dto.variants);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  update(@Param('id') id: string, @Body() dto: UpdateVariantDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
