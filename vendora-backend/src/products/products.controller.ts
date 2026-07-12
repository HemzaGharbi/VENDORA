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
  UploadedFiles,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { UploadService } from 'src/upload/upload.service';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from 'src/common/decorator/current-user.decorator';

@Controller('/products')
export class ProductsController {
  constructor(
    private readonly service: ProductsService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  @UseInterceptors(FilesInterceptor('images', 3))
  async create(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() createProductDto: CreateProductDto,
    @CurrentUser() user: any,
  ) {
    const uploadResults = await this.uploadService.uploadMultipleImages(files);
    createProductDto.images = uploadResults.map((r) => r.secure_url);
    return this.service.create(createProductDto, user);
  }

  @Get()
  findAll(@Query('search') search?: string, @Query('type') type?: string) {
    return this.service.findAll(search, type);
  }

  @Get('vendor/dashboard')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  async getDashboard(@CurrentUser() user: any) {
    return this.service.getVendorDashboard(user.id as string);
  }

  @Get('vendor/:vendorId')
  getVendorProducts(@Param('vendorId') vendorId: string) {
    return this.service.getVendorProducts(vendorId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'VENDOR')
  @UseInterceptors(FilesInterceptor('images', 3))
  async update(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: any,
  ) {
    if (files && files.length > 0) {
      const uploadResults =
        await this.uploadService.uploadMultipleImages(files);
      updateProductDto.images = uploadResults.map((r) => r.secure_url);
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
