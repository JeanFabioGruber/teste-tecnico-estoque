import { Controller, Get, Header } from '@nestjs/common';
import { ProductsService } from '../services/products.service';

@Controller('exports')
export class ProductsExportController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('products.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="produtos.csv"')
  exportCsv(): Promise<string> {
    return this.productsService.exportCsv();
  }
}
