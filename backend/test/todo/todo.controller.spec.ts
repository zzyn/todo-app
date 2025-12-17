import { Test, TestingModule } from '@nestjs/testing';
import { TodoController } from '../../src/todo/todo.controller';
import { TodoService } from '../../src/todo/todo.service';
import { NotFoundException } from '@nestjs/common';
import { TestHelper } from '../utils/test-utils';
import { CreateTodoDto } from '../../src/todo/dtos/create-todo.dto';
import { UpdateTodoDto } from '../../src/todo/dtos/update-todo.dto';
import { FilterTodoDto } from '../../src/todo/dtos/filter-todo.dto';
import { Todo } from '../../src/todo/schemas/todo.schema';

describe('TodoController', () => {
  let todoController: TodoController;
  let todoService: TodoService;

  const mockTodoService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [TodoController],
      providers: [
        {
          provide: TodoService,
          useValue: mockTodoService,
        },
      ],
    }).compile();

    todoController = app.get<TodoController>(TodoController);
    todoService = app.get<TodoService>(TodoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a todo successfully', async () => {
      const mockTodo = TestHelper.mockTodoDocument();
      mockTodoService.create.mockResolvedValue(mockTodo);

      const result = await todoController.create(
        TestHelper.validCreateTodoDto,
        TestHelper.mockUserId
      );

      expect(todoService.create).toHaveBeenCalledWith(
        TestHelper.validCreateTodoDto,
        TestHelper.mockUserId
      );
      expect(result).toEqual(mockTodo);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(
        todoController.create(TestHelper.validCreateTodoDto, '')
      ).rejects.toThrow('User ID is required');
    });

    it('should throw error when user ID is null', async () => {
      await expect(
        todoController.create(TestHelper.validCreateTodoDto, null as any)
      ).rejects.toThrow('User ID is required');
    });
  });

  describe('findAll', () => {
    it('should return all todos for user', async () => {
      const mockTodos = TestHelper.mockTodoList();
      mockTodoService.findAll.mockResolvedValue(mockTodos);

      const result = await todoController.findAll({}, TestHelper.mockUserId);

      expect(todoService.findAll).toHaveBeenCalledWith(TestHelper.mockUserId, {});
      expect(result).toEqual(mockTodos);
    });

    it('should return filtered todos', async () => {
      const mockTodos = TestHelper.mockTodoList();
      mockTodoService.findAll.mockResolvedValue(mockTodos);

      const result = await todoController.findAll(
        TestHelper.filterTodoDto,
        TestHelper.mockUserId
      );

      expect(todoService.findAll).toHaveBeenCalledWith(
        TestHelper.mockUserId,
        TestHelper.filterTodoDto
      );
      expect(result).toEqual(mockTodos);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(todoController.findAll({}, '')).rejects.toThrow(
        'User ID is required'
      );
    });
  });

  describe('findOne', () => {
    it('should return a todo by ID', async () => {
      const mockTodo = TestHelper.mockTodoDocument();
      mockTodoService.findOne.mockResolvedValue(mockTodo);

      const result = await todoController.findOne(
        TestHelper.mockTodoId,
        TestHelper.mockUserId
      );

      expect(todoService.findOne).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        TestHelper.mockUserId
      );
      expect(result).toEqual(mockTodo);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(
        todoController.findOne(TestHelper.mockTodoId, '')
      ).rejects.toThrow('User ID is required');
    });

    it('should propagate NotFoundException from service', async () => {
      const notFoundError = new NotFoundException('Todo not found');
      mockTodoService.findOne.mockRejectedValue(notFoundError);

      await expect(
        todoController.findOne('invalid-id', TestHelper.mockUserId)
      ).rejects.toThrow(notFoundError);
    });
  });

  describe('updatePartial', () => {
    it('should partially update a todo', async () => {
      const updatedTodo = {
        ...TestHelper.mockTodoDocument(),
        ...TestHelper.validUpdateTodoDto,
      };
      mockTodoService.update.mockResolvedValue(updatedTodo);

      const result = await todoController.updatePartial(
        TestHelper.mockTodoId,
        TestHelper.validUpdateTodoDto,
        TestHelper.mockUserId
      );

      expect(todoService.update).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        TestHelper.validUpdateTodoDto,
        TestHelper.mockUserId
      );
      expect(result).toEqual(updatedTodo);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(
        todoController.updatePartial(
          TestHelper.mockTodoId,
          TestHelper.validUpdateTodoDto,
          ''
        )
      ).rejects.toThrow('User ID is required');
    });

    it('should propagate NotFoundException from service', async () => {
      const notFoundError = new NotFoundException('Todo not found');
      mockTodoService.update.mockRejectedValue(notFoundError);

      await expect(
        todoController.updatePartial(
          'invalid-id',
          TestHelper.validUpdateTodoDto,
          TestHelper.mockUserId
        )
      ).rejects.toThrow(notFoundError);
    });
  });

  describe('update', () => {
    it('should update a todo completely', async () => {
      const updateDto: UpdateTodoDto = {
        name: 'Completely Updated Todo',
        description: 'Updated description',
        dueDate: '2024-12-31T23:59:59.000Z',
        status: 'Completed' as any,
        priority: 'High' as any,
        tags: ['updated'],
      };
      const updatedTodo = {
        ...TestHelper.mockTodoDocument(),
        ...updateDto,
      };
      mockTodoService.update.mockResolvedValue(updatedTodo);

      const result = await todoController.update(
        TestHelper.mockTodoId,
        updateDto,
        TestHelper.mockUserId
      );

      expect(todoService.update).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        updateDto,
        TestHelper.mockUserId
      );
      expect(result).toEqual(updatedTodo);
    });

    it('should throw error when user ID is missing', async () => {
      await expect(
        todoController.update(
          TestHelper.mockTodoId,
          TestHelper.validUpdateTodoDto,
          null as any
        )
      ).rejects.toThrow('User ID is required');
    });
  });

  describe('remove', () => {
    it('should remove a todo successfully', async () => {
      mockTodoService.remove.mockResolvedValue(undefined);

      await todoController.remove(TestHelper.mockTodoId, TestHelper.mockUserId);

      expect(todoService.remove).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        TestHelper.mockUserId
      );
    });

    it('should throw error when user ID is missing', async () => {
      await expect(
        todoController.remove(TestHelper.mockTodoId, undefined as any)
      ).rejects.toThrow('User ID is required');
    });

    it('should propagate NotFoundException from service', async () => {
      const notFoundError = new NotFoundException('Todo not found');
      mockTodoService.remove.mockRejectedValue(notFoundError);

      await expect(
        todoController.remove('invalid-id', TestHelper.mockUserId)
      ).rejects.toThrow(notFoundError);
    });
  });

  describe('Edge Cases', () => {
    it('should handle service errors gracefully', async () => {
      const serviceError = new Error('Database connection failed');
      mockTodoService.create.mockRejectedValue(serviceError);

      await expect(
        todoController.create(TestHelper.validCreateTodoDto, TestHelper.mockUserId)
      ).rejects.toThrow(serviceError);
    });

    it('should handle empty update DTO', async () => {
      const mockTodo = TestHelper.mockTodoDocument();
      mockTodoService.update.mockResolvedValue(mockTodo);

      const result = await todoController.updatePartial(
        TestHelper.mockTodoId,
        {},
        TestHelper.mockUserId
      );

      expect(todoService.update).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        {},
        TestHelper.mockUserId
      );
      expect(result).toEqual(mockTodo);
    });

    it('should handle complex filter combinations', async () => {
      const mockTodos = TestHelper.mockTodoList();
      mockTodoService.findAll.mockResolvedValue(mockTodos);

      const complexFilter: FilterTodoDto = {
        status: 'In Progress' as any,
        priority: 'High' as any,
        search: 'urgent',
        sortBy: 'dueDate',
        ascending: true,
      };

      const result = await todoController.findAll(
        complexFilter,
        TestHelper.mockUserId
      );

      expect(todoService.findAll).toHaveBeenCalledWith(
        TestHelper.mockUserId,
        complexFilter
      );
      expect(result).toEqual(mockTodos);
    });
  });

  describe('User Authorization', () => {
    it('should ensure user isolation for all operations', async () => {
      const user1Id = TestHelper.mockUserId;
      const user2Id = TestHelper.anotherUserId;
      const mockTodo = TestHelper.mockTodoDocument(user1Id);

      // Create - should pass user ID to service
      mockTodoService.create.mockResolvedValue(mockTodo);
      await todoController.create(TestHelper.validCreateTodoDto, user1Id);
      expect(mockTodoService.create).toHaveBeenCalledWith(
        TestHelper.validCreateTodoDto,
        user1Id
      );

      // FindAll - should pass user ID to service
      mockTodoService.findAll.mockResolvedValue([mockTodo]);
      await todoController.findAll({}, user1Id);
      expect(mockTodoService.findAll).toHaveBeenCalledWith(user1Id, {});

      // FindOne - should pass user ID to service
      mockTodoService.findOne.mockResolvedValue(mockTodo);
      await todoController.findOne(TestHelper.mockTodoId, user1Id);
      expect(mockTodoService.findOne).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        user1Id
      );

      // Update - should pass user ID to service
      mockTodoService.update.mockResolvedValue(mockTodo);
      await todoController.updatePartial(
        TestHelper.mockTodoId,
        TestHelper.validUpdateTodoDto,
        user1Id
      );
      expect(mockTodoService.update).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        TestHelper.validUpdateTodoDto,
        user1Id
      );

      // Remove - should pass user ID to service
      mockTodoService.remove.mockResolvedValue(undefined);
      await todoController.remove(TestHelper.mockTodoId, user1Id);
      expect(mockTodoService.remove).toHaveBeenCalledWith(
        TestHelper.mockTodoId,
        user1Id
      );
    });
  });
});