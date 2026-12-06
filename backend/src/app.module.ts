import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from './categories/categories.module';
import { buildDatabaseOptions } from './database/database.options';
import { EmployeesModule } from './employees/employees.module';
import { ProductsModule } from './products/products.module';
import { SuppliersModule } from './suppliers/suppliers.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => buildDatabaseOptions((key) => config.get<string>(key)),
    }),
    CategoriesModule,
    SuppliersModule,
    EmployeesModule,
    ProductsModule,
  ],
})
export class AppModule {}
