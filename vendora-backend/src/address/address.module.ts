import { Module } from '@nestjs/common';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';
import { PrismaService } from 'prisma/prisma.service';

@Module({
  providers: [AddressService, PrismaService],
  controllers: [AddressController],
})
export class AddressModule {}
