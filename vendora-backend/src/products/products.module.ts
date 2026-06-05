import { Module } from '@nestjs/common';

import { ProductsService } from './products.service';
import { UploadModule } from 'src/upload/upload.module';
import { ProductsController } from './products.controller';
import { ProductsRepository } from './products.repository';
import { PrismaService } from 'prisma/prisma.service';

@Module({
  imports: [UploadModule],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository, PrismaService],
})
export class ProductsModule {}
