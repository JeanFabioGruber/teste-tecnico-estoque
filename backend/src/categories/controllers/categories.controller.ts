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
import { SaveCategoryDto } from '../dtos/categories.dto';
import { CategoryResponse } from '../interfaces/categories.interface';
import { CategoriesService } from '../services/categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  create(@Body() dto: SaveCategoryDto): Promise<CategoryResponse> {
    return this.categoriesService.create(dto);
  }

  @Get()
  findPage(@Query() query: PageQueryDto): Promise<Page<CategoryResponse>> {
    return this.categoriesService.findPage(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CategoryResponse> {
    return this.categoriesService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SaveCategoryDto,
  ): Promise<CategoryResponse> {
    return this.categoriesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.categoriesService.remove(id);
  }
}
