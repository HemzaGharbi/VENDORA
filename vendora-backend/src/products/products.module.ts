import { Module } from '@nestjs/common';

import { ProductsService } from './products.service';
import { UploadModule } from 'src/upload/upload.module';
import { ProductsController } from './products.controller';
import { ProductsRepository } from './products.repository';
import { PrismaService } from 'prisma/prisma.service';
import { VariantService } from './variant.service';
import { VariantController } from './variants.controller';

@Module({
  imports: [UploadModule],
  controllers: [ProductsController, VariantController],
  providers: [
    ProductsService,
    ProductsRepository,
    PrismaService,
    VariantService,
  ],
})
export class ProductsModule {}
