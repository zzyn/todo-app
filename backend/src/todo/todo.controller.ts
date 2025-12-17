import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Headers,
  HttpCode,
  HttpStatus,
  Put,
} from '@nestjs/common';
import { TodoService } from './todo.service';
import { CreateTodoDto } from './dtos/create-todo.dto';
import { UpdateTodoDto } from './dtos/update-todo.dto';
import { FilterTodoDto } from './dtos/filter-todo.dto';
import { Todo } from './schemas/todo.schema';

@Controller('todos')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Post()
  async create(
    @Body() createTodoDto: CreateTodoDto,
    @Headers('x-user-id') userId: string
  ): Promise<Todo> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.create(createTodoDto, userId);
  }

  @Get()
  async findAll(
    @Query() filterDto: FilterTodoDto,
    @Headers('x-user-id') userId: string
  ): Promise<Todo[]> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.findAll(userId, filterDto);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string
  ): Promise<Todo> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.findOne(id, userId);
  }

  @Patch(':id')
  async updatePartial(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @Headers('x-user-id') userId: string
  ): Promise<Todo> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.update(id, updateTodoDto, userId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @Headers('x-user-id') userId: string
  ): Promise<Todo> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.update(id, updateTodoDto, userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string
  ): Promise<void> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return this.todoService.remove(id, userId);
  }
}
