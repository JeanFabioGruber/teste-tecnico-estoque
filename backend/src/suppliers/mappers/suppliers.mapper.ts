import { SupplierEntity } from '../entities/supplier.entity';
import { SupplierResponse } from '../interfaces/suppliers.interface';

export class SuppliersMapper {
  static mapOne(supplier: SupplierEntity): SupplierResponse {
    return {
      id: supplier.id,
      name: supplier.name,
      taxId: supplier.taxId,
    };
  }

  static mapMany(suppliers: SupplierEntity[]): SupplierResponse[] {
    return suppliers.map((supplier) => SuppliersMapper.mapOne(supplier));
  }
}
