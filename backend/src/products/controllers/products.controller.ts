import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { PageQueryDto } from '../../common/dtos/page-query.dto';
import { Page } from '../../common/interfaces/page.interface';
import { CreateProductDto, UpdateProductDto } from '../dtos/products.dto';
import { ProductResponse, StockValueResponse } from '../interfaces/products.interface';
import { ProductsService } from '../services/products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() dto: CreateProductDto): Promise<ProductResponse> {
    return this.productsService.create(dto);
  }

  @Get()
  findPage(@Query() query: PageQueryDto): Promise<Page<ProductResponse>> {
    return this.productsService.findPage(query);
  }

  @Get('stock-value')
  findStockValue(): Promise<StockValueResponse> {
    return this.productsService.findStockValue();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProductResponse> {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponse> {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.productsService.remove(id);
  }
}
