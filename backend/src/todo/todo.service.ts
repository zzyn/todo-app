import { Messages } from 'src/shared/messages';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Todo, TodoDocument } from './schemas/todo.schema';
import { CreateTodoDto } from './dtos/create-todo.dto';
import { UpdateTodoDto } from './dtos/update-todo.dto';
import { FilterTodoDto } from './dtos/filter-todo.dto';

@Injectable()
export class TodoService {
  constructor(@InjectModel(Todo.name) private todoModel: Model<TodoDocument>) {}

  async create(createTodoDto: CreateTodoDto, userId: string): Promise<Todo> {
    const createdTodo = new this.todoModel({
      ...createTodoDto,
      dueDate: new Date(createTodoDto.dueDate),
      userId,
    });
    return createdTodo.save();
  }

  async findAll(userId: string, filterDto?: FilterTodoDto): Promise<Todo[]> {
    let query: any=  {userId: userId };

    // Apply filters
    if (filterDto?.status) {
      query = { ...query, status: filterDto.status };
    }

    if (filterDto?.priority) {
      query = { ...query, priority: filterDto.priority };
    }

    if (filterDto?.search) {
      query = {
        ...query,
        $or: [
          { name: { $regex: filterDto.search, $options: 'i' } },
          { description: { $regex: filterDto.search, $options: 'i' } },
        ],
      };
    }

    // Build sort object
    let sort = {};
    if (filterDto?.sortBy) {
      const direction = filterDto.ascending ? 1 : -1;
      sort = { [filterDto.sortBy]: direction };
    } else {
      sort = { createdAt: -1 }; // Default sort by creation date
    }

    return this.todoModel.find(query).sort(sort).exec();
  }

  async findOne(id: string, userId: string): Promise<Todo> {
    const todo = await this.todoModel.findOne({ _id: id, userId }).exec();
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
    return todo;
  }

  async update(id: string, updateTodoDto: UpdateTodoDto, userId: string): Promise<Todo> {
    const updatedTodo = await this.todoModel.findOneAndUpdate(
      { _id: id, userId },
      updateTodoDto,
      { new: true }
    ).exec();

    if (!updatedTodo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    return updatedTodo;
  }

  async remove(id: string, userId: string): Promise<void> {
    const result = await this.todoModel.deleteOne({ _id: id, userId }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
  }
}
