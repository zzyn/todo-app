import { TodoStatus, Priority, TodoDocument } from '../../src/todo/schemas/todo.schema';
import { CreateTodoDto } from '../../src/todo/dtos/create-todo.dto';
import { FilterTodoDto } from '../../src/todo/dtos/filter-todo.dto';
import { UpdateTodoDto } from '../../src/todo/dtos/update-todo.dto';
import { Types } from 'mongoose';

export class TestHelper {
  static readonly mockUserId = 'test-user-123';
  static readonly mockTodoId = '507f1f77bcf86cd799439011';
  static readonly anotherUserId = 'another-user-456';

  static readonly validCreateTodoDto: CreateTodoDto = {
    name: 'Test Todo',
    description: 'Test Description',
    dueDate: '2024-12-31T23:59:59.000Z',
    priority: Priority.MEDIUM,
    tags: ['test', 'unit-test']
  };

  static readonly anotherValidCreateTodoDto: CreateTodoDto = {
    name: 'Another Test Todo',
    description: 'Another Test Description',
    dueDate: '2024-12-25T23:59:59.000Z',
    priority: Priority.HIGH,
    status: TodoStatus.IN_PROGRESS,
    tags: ['urgent', 'work']
  };

  static readonly invalidCreateTodoDto = {
    name: '',
    description: 'Test Description',
    dueDate: 'invalid-date'
  };

  static readonly validUpdateTodoDto: UpdateTodoDto = {
    name: 'Updated Todo Name',
    status: TodoStatus.COMPLETED
  };

  static readonly filterTodoDto: FilterTodoDto = {
    status: TodoStatus.NOT_STARTED,
    priority: Priority.MEDIUM,
    search: 'Test',
    sortBy: 'createdAt',
    ascending: false
  };

  static mockTodoDocument(userId: string = TestHelper.mockUserId, todoId?: string): Partial<TodoDocument> {
    return {
      _id: new Types.ObjectId(todoId || TestHelper.mockTodoId),
      name: 'Test Todo',
      description: 'Test Description',
      dueDate: new Date('2024-12-31T23:59:59.000Z'),
      status: TodoStatus.NOT_STARTED,
      priority: Priority.MEDIUM,
      tags: ['test', 'unit-test'],
      userId
    };
  }

  static mockTodoList(userId: string = TestHelper.mockUserId): Partial<TodoDocument>[] {
    return [
      {
        ...TestHelper.mockTodoDocument(userId, '507f1f77bcf86cd799439011'),
        name: 'First Todo',
        status: TodoStatus.NOT_STARTED,
        priority: Priority.HIGH
      },
      {
        ...TestHelper.mockTodoDocument(userId, '507f1f77bcf86cd799439012'),
        name: 'Second Todo',
        status: TodoStatus.IN_PROGRESS,
        priority: Priority.MEDIUM
      },
      {
        ...TestHelper.mockTodoDocument(userId, '507f1f77bcf86cd799439013'),
        name: 'Third Todo',
        status: TodoStatus.COMPLETED,
        priority: Priority.LOW
      }
    ];
  }
}