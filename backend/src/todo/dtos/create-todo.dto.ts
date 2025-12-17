import { IsString, IsNotEmpty, IsEnum, IsDate, IsOptional, IsArray, IsISO8601 } from 'class-validator';
import { TodoStatus, Priority } from '../schemas/todo.schema';
import { ApiProperty } from '@nestjs/swagger/dist/decorators/api-property.decorator';

export class CreateTodoDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsISO8601()
  dueDate: string;

  @IsEnum(TodoStatus)
  @IsOptional()
  status?: TodoStatus;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
