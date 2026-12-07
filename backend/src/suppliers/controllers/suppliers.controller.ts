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
import { SaveSupplierDto } from '../dtos/suppliers.dto';
import { SupplierResponse } from '../interfaces/suppliers.interface';
import { SuppliersService } from '../services/suppliers.service';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  create(@Body() dto: SaveSupplierDto): Promise<SupplierResponse> {
    return this.suppliersService.create(dto);
  }

  @Get()
  findPage(@Query() query: PageQueryDto): Promise<Page<SupplierResponse>> {
    return this.suppliersService.findPage(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<SupplierResponse> {
    return this.suppliersService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SaveSupplierDto,
  ): Promise<SupplierResponse> {
    return this.suppliersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.suppliersService.remove(id);
  }
}
