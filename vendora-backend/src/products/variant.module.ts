import { Module } from '@nestjs/common';
import { VariantService } from './variant.service';
import { PrismaService } from 'prisma/prisma.service';
import { VariantController } from './variants.controller';

@Module({
  controllers: [VariantController],
  providers: [VariantService, PrismaService],
  exports: [VariantService],
})
export class VariantModule {}
