import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trimmed } from '../../common/decorators/trimmed.decorator';
import { EMPLOYEE_NAME_MAX_LENGTH } from '../constants/employees.constant';

export class SaveEmployeeDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(EMPLOYEE_NAME_MAX_LENGTH)
  name: string;
}
