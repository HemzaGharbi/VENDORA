import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'The Name must be text' })
  @IsNotEmpty({ message: 'The Name field, cannot be Empty' })
  name!: string;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsUUID('4', { message: 'parentId must be a valid UUID' })
  @IsOptional()
  parentId?: string;
}
