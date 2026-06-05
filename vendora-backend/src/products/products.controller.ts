import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { UploadService } from 'src/upload/upload.service';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';
import { GetProductsQueryDto } from './dto/get-products-query.dto';

@Controller('/products')
export class ProductsController {
  constructor(
    private readonly service: ProductsService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createProductDto: CreateProductDto,
    @CurrentUser() user: any,
  ) {
    const uploadResult = await this.uploadService.uploadImage(file);
    createProductDto.images = [uploadResult.secure_url];
    return this.service.create(createProductDto, user);
  }

  @Get()
  findAll(@Query() query: GetProductsQueryDto) {
    return this.service.findAll(query);
  }

  @Get('/vendor/dashboard')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  async getDashboard(@CurrentUser() user: any) {
    return this.service.getVendorDashboard(user.id as string);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: any,
  ) {
    if (file) {
      const uploadResult = await this.uploadService.uploadImage(file);
      updateProductDto.images = [uploadResult.secure_url];
    }

    return this.service.update(id, updateProductDto, user);
  }
  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.delete(id, user);
  }
}
