import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { TodoService } from '../../src/todo/todo.service';
import { Todo, TodoDocument } from '../../src/todo/schemas/todo.schema';
import { CreateTodoDto } from '../../src/todo/dtos/create-todo.dto';
import { UpdateTodoDto } from '../../src/todo/dtos/update-todo.dto';
import { FilterTodoDto } from '../../src/todo/dtos/filter-todo.dto';
import { NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { TestHelper } from '../utils/test-utils';

describe('TodoService', () => {
  let service: TodoService;
  let todoModel: jest.Mocked<Model<TodoDocument>>;

  const mockTodoModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    deleteOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodoService,
        {
          provide: getModelToken(Todo.name),
          useValue: mockTodoModel,
        },
      ],
    }).compile();

    service = module.get<TodoService>(TodoService);
    todoModel = module.get(getModelToken(Todo.name)) as jest.Mocked<Model<TodoDocument>>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a todo successfully', async () => {
      const createTodoDto: CreateTodoDto = TestHelper.validCreateTodoDto;
      const expectedTodo = TestHelper.mockTodoDocument(TestHelper.mockUserId);
      
      // Mock the model constructor call
      const mockTodoInstance = {
        save: jest.fn().mockResolvedValue(expectedTodo),
      };
      (service as any).todoModel = jest.fn().mockImplementation(() => mockTodoInstance);

      const result = await service.create(createTodoDto, TestHelper.mockUserId);

      expect((service as any).todoModel).toHaveBeenCalledWith({
        ...createTodoDto,
        dueDate: new Date(createTodoDto.dueDate),
        userId: TestHelper.mockUserId,
      });
      expect(mockTodoInstance.save).toHaveBeenCalled();
      expect(result).toEqual(expectedTodo);
    });

    it('should handle save errors', async () => {
      const createTodoDto: CreateTodoDto = TestHelper.validCreateTodoDto;
      const error = new Error('Database error');
      
      const mockTodoInstance = {
        save: jest.fn().mockRejectedValue(error),
      };
      (service as any).todoModel = jest.fn().mockImplementation(() => mockTodoInstance);

      await expect(service.create(createTodoDto, TestHelper.mockUserId)).rejects.toThrow(error);
    });
  });

  describe('findAll', () => {
    it('should return all todos for user without filters', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      const result = await service.findAll(TestHelper.mockUserId);

      expect(todoModel.find).toHaveBeenCalledWith({ userId: TestHelper.mockUserId });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(result).toEqual(mockTodos);
    });

    it('should return filtered todos with status filter', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = { status: 'Not Started' as any };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        status: 'Not Started',
      });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ createdAt: -1 });
    });

    it('should return filtered todos with priority filter', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = { priority: 'High' as any };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        priority: 'High',
      });
    });

    it('should return filtered todos with search term', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = { search: 'Test' };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        $or: [
          { name: { $regex: 'Test', $options: 'i' } },
          { description: { $regex: 'Test', $options: 'i' } },
        ],
      });
    });

    it('should return filtered todos with custom sort', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = { sortBy: 'dueDate', ascending: true };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({ userId: TestHelper.mockUserId });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ dueDate: 1 });
    });

    it('should return filtered todos with descending sort', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = { sortBy: 'name', ascending: false };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({ userId: TestHelper.mockUserId });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ name: -1 });
    });

    it('should handle complex filter combinations', async () => {
      const mockTodos = TestHelper.mockTodoList();
      const filterDto: FilterTodoDto = {
        status: 'In Progress' as any,
        priority: 'High' as any,
        search: 'urgent',
        sortBy: 'priority',
        ascending: false,
      };
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        status: 'In Progress',
        priority: 'High',
        $or: [
          { name: { $regex: 'urgent', $options: 'i' } },
          { description: { $regex: 'urgent', $options: 'i' } },
        ],
      });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ priority: -1 });
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      const mockSortQuery = { exec: jest.fn().mockRejectedValue(error) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await expect(service.findAll(TestHelper.mockUserId)).rejects.toThrow(error);
    });
  });

  describe('findOne', () => {
    it('should return a todo by ID and user ID', async () => {
      const mockTodo = TestHelper.mockTodoDocument();
      const mockQuery = { exec: jest.fn().mockResolvedValue(mockTodo) };
      
      todoModel.findOne.mockReturnValue(mockQuery as any);

      const result = await service.findOne(TestHelper.mockTodoId, TestHelper.mockUserId);

      expect(todoModel.findOne).toHaveBeenCalledWith({
        _id: TestHelper.mockTodoId,
        userId: TestHelper.mockUserId,
      });
      expect(result).toEqual(mockTodo);
    });

    it('should throw NotFoundException when todo not found', async () => {
      const mockQuery = { exec: jest.fn().mockResolvedValue(null) };
      
      todoModel.findOne.mockReturnValue(mockQuery as any);

      await expect(
        service.findOne('nonexistent-id', TestHelper.mockUserId)
      ).rejects.toThrow(
        new NotFoundException('Todo with ID nonexistent-id not found')
      );
    });

    it('should handle database errors', async () => {
      const error = new Error('Database error');
      const mockQuery = { exec: jest.fn().mockRejectedValue(error) };
      
      todoModel.findOne.mockReturnValue(mockQuery as any);

      await expect(
        service.findOne(TestHelper.mockTodoId, TestHelper.mockUserId)
      ).rejects.toThrow(error);
    });
  });

  describe('update', () => {
    it('should update a todo successfully', async () => {
      const updateDto: UpdateTodoDto = TestHelper.validUpdateTodoDto;
      const updatedTodo = {
        ...TestHelper.mockTodoDocument(),
        ...updateDto,
      };
      const mockQuery = { exec: jest.fn().mockResolvedValue(updatedTodo) };
      
      todoModel.findOneAndUpdate.mockReturnValue(mockQuery as any);

      const result = await service.update(
        TestHelper.mockTodoId,
        updateDto,
        TestHelper.mockUserId
      );

      expect(todoModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: TestHelper.mockTodoId, userId: TestHelper.mockUserId },
        updateDto,
        { new: true }
      );
      expect(result).toEqual(updatedTodo);
    });

    it('should throw NotFoundException when todo to update not found', async () => {
      const updateDto: UpdateTodoDto = { name: 'Updated Name' };
      const mockQuery = { exec: jest.fn().mockResolvedValue(null) };
      
      todoModel.findOneAndUpdate.mockReturnValue(mockQuery as any);

      await expect(
        service.update('nonexistent-id', updateDto, TestHelper.mockUserId)
      ).rejects.toThrow(
        new NotFoundException('Todo with ID nonexistent-id not found')
      );
    });

    it('should handle empty update DTO', async () => {
      const updateDto: UpdateTodoDto = {};
      const mockTodo = TestHelper.mockTodoDocument();
      const mockQuery = { exec: jest.fn().mockResolvedValue(mockTodo) };
      
      todoModel.findOneAndUpdate.mockReturnValue(mockQuery as any);

      const result = await service.update(
        TestHelper.mockTodoId,
        updateDto,
        TestHelper.mockUserId
      );

      expect(todoModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: TestHelper.mockTodoId, userId: TestHelper.mockUserId },
        {},
        { new: true }
      );
      expect(result).toEqual(mockTodo);
    });

    it('should handle database errors', async () => {
      const updateDto: UpdateTodoDto = { name: 'Updated Name' };
      const error = new Error('Database error');
      const mockQuery = { exec: jest.fn().mockRejectedValue(error) };
      
      todoModel.findOneAndUpdate.mockReturnValue(mockQuery as any);

      await expect(
        service.update(TestHelper.mockTodoId, updateDto, TestHelper.mockUserId)
      ).rejects.toThrow(error);
    });
  });

  describe('remove', () => {
    it('should remove a todo successfully', async () => {
      const mockResult = { deletedCount: 1 };
      const mockQuery = { exec: jest.fn().mockResolvedValue(mockResult) };
      
      todoModel.deleteOne.mockReturnValue(mockQuery as any);

      await service.remove(TestHelper.mockTodoId, TestHelper.mockUserId);

      expect(todoModel.deleteOne).toHaveBeenCalledWith({
        _id: TestHelper.mockTodoId,
        userId: TestHelper.mockUserId,
      });
    });

    it('should throw NotFoundException when todo to delete not found', async () => {
      const mockResult = { deletedCount: 0 };
      const mockQuery = { exec: jest.fn().mockResolvedValue(mockResult) };
      
      todoModel.deleteOne.mockReturnValue(mockQuery as any);

      await expect(
        service.remove('nonexistent-id', TestHelper.mockUserId)
      ).rejects.toThrow(
        new NotFoundException('Todo with ID nonexistent-id not found')
      );
    });

    it('should handle database errors', async () => {
      const error = new Error('Database error');
      const mockQuery = { exec: jest.fn().mockRejectedValue(error) };
      
      todoModel.deleteOne.mockReturnValue(mockQuery as any);

      await expect(
        service.remove(TestHelper.mockTodoId, TestHelper.mockUserId)
      ).rejects.toThrow(error);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle null/undefined filter values', async () => {
      const filterDto: FilterTodoDto = {
        status: undefined,
        priority: undefined,
        search: undefined,
        sortBy: undefined,
        ascending: undefined,
      };
      const mockTodos = TestHelper.mockTodoList();
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({ userId: TestHelper.mockUserId });
      expect((mockSortQuery as any).sort).toHaveBeenCalledWith({ createdAt: -1 });
    });

    it('should handle empty search term', async () => {
      const filterDto: FilterTodoDto = { search: '' };
      const mockTodos = TestHelper.mockTodoList();
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      // Empty string is falsy in JavaScript, so no search query should be added
      expect(todoModel.find).toHaveBeenCalledWith({ userId: TestHelper.mockUserId });
    });

    it('should handle special characters in search', async () => {
      const filterDto: FilterTodoDto = { search: 'test@#$%' };
      const mockTodos = TestHelper.mockTodoList();
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        $or: [
          { name: { $regex: 'test@#$%', $options: 'i' } },
          { description: { $regex: 'test@#$%', $options: 'i' } },
        ],
      });
    });

    it('should handle very long search terms', async () => {
      const longSearchTerm = 'a'.repeat(1000);
      const filterDto: FilterTodoDto = { search: longSearchTerm };
      const mockTodos = TestHelper.mockTodoList();
      const mockSortQuery = { exec: jest.fn().mockResolvedValue(mockTodos) };
      
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);

      await service.findAll(TestHelper.mockUserId, filterDto);

      expect(todoModel.find).toHaveBeenCalledWith({
        userId: TestHelper.mockUserId,
        $or: [
          { name: { $regex: longSearchTerm, $options: 'i' } },
          { description: { $regex: longSearchTerm, $options: 'i' } },
        ],
      });
    });
  });

  describe('User Isolation', () => {
    it('should ensure user isolation in all operations', async () => {
      const user1Id = TestHelper.mockUserId;
      const user2Id = TestHelper.anotherUserId;

      // FindAll - should filter by userId
      const mockSortQuery = { exec: jest.fn().mockResolvedValue([]) };
      todoModel.find.mockReturnValue(mockSortQuery as any);
      (mockSortQuery as any).sort = jest.fn().mockReturnValue(mockSortQuery);
      await service.findAll(user2Id);
      expect(todoModel.find).toHaveBeenCalledWith({ userId: user2Id });

      // FindOne - should filter by userId, return mock todo to avoid NotFoundException
      const mockTodo = TestHelper.mockTodoDocument(user1Id);
      const mockQuery = { exec: jest.fn().mockResolvedValue(mockTodo) };
      todoModel.findOne.mockReturnValue(mockQuery as any);
      await service.findOne(TestHelper.mockTodoId, user1Id);
      expect(todoModel.findOne).toHaveBeenCalledWith({
        _id: TestHelper.mockTodoId,
        userId: user1Id,
      });

      // Update - should filter by userId, return mock todo to avoid NotFoundException
      todoModel.findOneAndUpdate.mockReturnValue(mockQuery as any);
      await service.update(TestHelper.mockTodoId, {}, user2Id);
      expect(todoModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: TestHelper.mockTodoId, userId: user2Id },
        {},
        { new: true }
      );

      // Remove - should filter by userId, return deletedCount: 1 to avoid NotFoundException
      const mockDeleteResult = { deletedCount: 1 };
      const mockDeleteQuery = { exec: jest.fn().mockResolvedValue(mockDeleteResult) };
      todoModel.deleteOne.mockReturnValue(mockDeleteQuery as any);
      await service.remove(TestHelper.mockTodoId, user1Id);
      expect(todoModel.deleteOne).toHaveBeenCalledWith({
        _id: TestHelper.mockTodoId,
        userId: user1Id,
      });
    });
  });
});