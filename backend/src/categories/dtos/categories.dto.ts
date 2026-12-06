import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trimmed } from '../../common/decorators/trimmed.decorator';
import { CATEGORY_NAME_MAX_LENGTH } from '../constants/categories.constant';

export class SaveCategoryDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(CATEGORY_NAME_MAX_LENGTH)
  name: string;
}
