import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Category } from '@prisma/client';
import { CategoryRepository } from './category.repository';

@Injectable()
export class CategoryService {
  constructor(private readonly repo: CategoryRepository) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    return await this.repo.create(createCategoryDto);
  }

  async findAll(): Promise<Category[]> {
    return await this.repo.findAllTree();
  }

  async findById(id: string): Promise<Category> {
    const category = await this.repo.findOne(id);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    await this.findById(id);
    return await this.repo.update(id, updateCategoryDto);
  }

  async delete(id: string): Promise<Category> {
    await this.findById(id);
    return await this.repo.remove(id);
  }
}
