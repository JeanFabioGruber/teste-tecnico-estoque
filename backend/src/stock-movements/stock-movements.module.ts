import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from '../products/entities/product.entity';
import { StockMovementsController } from './controllers/stock-movements.controller';
import { StockMovementEntity } from './entities/stock-movement.entity';
import { StockBalancesRepository } from './repositories/stock-balances.repository';
import { StockMovementsService } from './services/stock-movements.service';

@Module({
  imports: [TypeOrmModule.forFeature([StockMovementEntity, ProductEntity])],
  controllers: [StockMovementsController],
  providers: [StockMovementsService, StockBalancesRepository],
  exports: [StockBalancesRepository],
})
export class StockMovementsModule {}
