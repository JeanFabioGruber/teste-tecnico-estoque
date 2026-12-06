import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockMovementsModule } from '../stock-movements/stock-movements.module';
import { ProductsController } from './controllers/products.controller';
import { ProductEntity } from './entities/product.entity';
import { ProductsService } from './services/products.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity]), StockMovementsModule],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
