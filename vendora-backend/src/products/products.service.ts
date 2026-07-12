import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly repo: ProductsRepository) {}

  async create(createProductDto: CreateProductDto, currentUser: any) {
    return this.repo.create(createProductDto, currentUser.id as string);
  }

  async findAll(search?: string, type?: string) {
    return this.repo.findAll({ search, type });
  }

  async getVendorProducts(vendorId: string) {
    return this.repo.getVendorProducts(vendorId);
  }

  async findOne(id: string) {
    const product = await this.repo.findOne(id);
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async update(id: string, updateData: UpdateProductDto, currentUser: any) {
    const product = await this.findOne(id);

    if (currentUser.role !== 'ADMIN' && product.vendorId !== currentUser.id) {
      throw new ForbiddenException('You can only update your own products');
    }

    if (!updateData.images || updateData.images.length === 0) {
      updateData.images = product.images;
    }

    return this.repo.update(id, updateData);
  }

  async delete(id: string, currentUser: any) {
    const product = await this.findOne(id);

    if (currentUser.role !== 'ADMIN' && product.vendorId !== currentUser.id) {
      throw new ForbiddenException('You can only delete your own products');
    }

    return this.repo.delete(id);
  }

  async getVendorDashboard(vendorId: string) {
    return this.repo.getVendorMetrics(vendorId);
  }
}
