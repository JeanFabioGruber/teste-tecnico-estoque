import { Controller, Get } from '@nestjs/common';
import { MonthlyTotalsResponse } from '../interfaces/stock-movements.interface';
import { StockMovementsService } from '../services/stock-movements.service';

@Controller('stock-movements')
export class MonthlyTotalsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Get('monthly')
  findMonthlyTotals(): Promise<MonthlyTotalsResponse[]> {
    return this.stockMovementsService.findMonthlyTotals();
  }
}
