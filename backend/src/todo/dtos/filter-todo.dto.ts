import { IsEnum, IsOptional, IsString, IsBoolean } from 'class-validator';
import { TodoStatus, Priority } from '../schemas/todo.schema';

export class FilterTodoDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(TodoStatus)
  status?: TodoStatus;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsBoolean()
  ascending?: boolean;
}
