import { CreateCategories1796515200000 } from './1796515200000-create-categories';
import { CreateSuppliers1796515300000 } from './1796515300000-create-suppliers';
import { CreateEmployees1796515400000 } from './1796515400000-create-employees';
import { CreateProducts1796515500000 } from './1796515500000-create-products';
import { CreateStockMovements1796515600000 } from './1796515600000-create-stock-movements';
import { SeedSampleData1796515700000 } from './1796515700000-seed-sample-data';

export const MIGRATIONS = [
  CreateCategories1796515200000,
  CreateSuppliers1796515300000,
  CreateEmployees1796515400000,
  CreateProducts1796515500000,
  CreateStockMovements1796515600000,
  SeedSampleData1796515700000,
];
