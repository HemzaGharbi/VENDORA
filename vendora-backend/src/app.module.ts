import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { CategoryModule } from './category/category.module';
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './users/users.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { AddressModule } from './address/address.module';
import { ReviewModule } from './review/review.module';
import { UploadModule } from './upload/upload.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { NotificationModule } from './notification/notification.module';
import { VariantModule } from './products/variant.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    CategoryModule,
    ProductsModule,
    AuthModule,
    UserModule,
    CartModule,
    OrderModule,
    OrderModule,
    AddressModule,
    ReviewModule,
    UploadModule,
    WishlistModule,
    WishlistModule,
    NotificationModule,
    VariantModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
