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
import { SaveEmployeeDto } from '../dtos/employees.dto';
import { EmployeeResponse } from '../interfaces/employees.interface';
import { EmployeesService } from '../services/employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  create(@Body() dto: SaveEmployeeDto): Promise<EmployeeResponse> {
    return this.employeesService.create(dto);
  }

  @Get()
  findPage(@Query() query: PageQueryDto): Promise<Page<EmployeeResponse>> {
    return this.employeesService.findPage(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<EmployeeResponse> {
    return this.employeesService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SaveEmployeeDto,
  ): Promise<EmployeeResponse> {
    return this.employeesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.employeesService.remove(id);
  }
}
