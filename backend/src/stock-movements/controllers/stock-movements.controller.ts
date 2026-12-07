import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { Page } from '../../common/interfaces/page.interface';
import { CreateStockMovementDto, ListStockMovementsQueryDto } from '../dtos/stock-movements.dto';
import { StockMovementResponse } from '../interfaces/stock-movements.interface';
import { StockMovementsService } from '../services/stock-movements.service';

@Controller('products/:productId/movements')
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Post()
  register(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: CreateStockMovementDto,
  ): Promise<StockMovementResponse> {
    return this.stockMovementsService.register(productId, dto);
  }

  @Get()
  findByProduct(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query() query: ListStockMovementsQueryDto,
  ): Promise<Page<StockMovementResponse>> {
    return this.stockMovementsService.findByProduct(productId, query);
  }
}
