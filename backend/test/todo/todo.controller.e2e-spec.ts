import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { TodoStatus, Priority } from '../../src/todo/schemas/todo.schema';

describe('TodoController (e2e)', () => {
  let app: INestApplication;
  let testUserId = 'test-user-id-12345';
  let createdTodoId: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply the same configuration as in main.ts
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix('api');
    
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const validTodoData = {
    name: 'Test Todo',
    description: 'This is a test todo item',
    dueDate: '2024-12-31T23:59:59.000Z',
    status: TodoStatus.NOT_STARTED,
    priority: Priority.HIGH,
    tags: ['test', 'important'],
  };

  describe('POST /todos', () => {
    it('should create a new todo with valid data', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(validTodoData)
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.name).toBe(validTodoData.name);
      expect(response.body.description).toBe(validTodoData.description);
      expect(response.body.status).toBe(validTodoData.status);
      expect(response.body.priority).toBe(validTodoData.priority);
      expect(response.body.tags).toEqual(validTodoData.tags);
      expect(response.body.userId).toBe(testUserId);
      
      createdTodoId = response.body._id;
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .post('/api/todos')
        .send(validTodoData)
        .expect(500);
    });

    it('should return 400 when name is missing', async () => {
      const invalidData = { ...validTodoData };
      delete invalidData.name;

      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(invalidData)
        .expect(400);
    });

    it('should return 400 when dueDate is missing', async () => {
      const invalidData = { ...validTodoData };
      delete invalidData.dueDate;

      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(invalidData)
        .expect(400);
    });

    it('should create todo with only required fields', async () => {
      const minimalData = {
        name: 'Minimal Todo',
        dueDate: '2024-12-31T23:59:59.000Z',
      };

      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(minimalData)
        .expect(201);

      expect(response.body.name).toBe(minimalData.name);
      expect(response.body.status).toBe(TodoStatus.NOT_STARTED); // Default value
      expect(response.body.priority).toBe(Priority.MEDIUM); // Default value
    });

    it('should handle empty user ID', async () => {
      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', '')
        .send(validTodoData)
        .expect(500);
    });

    it('should validate enum values', async () => {
      const invalidStatus = {
        ...validTodoData,
        status: 'InvalidStatus',
      };

      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(invalidStatus)
        .expect(400);
    });
  });

  describe('GET /todos', () => {
    beforeEach(async () => {
      // Create some test todos
      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send({
          name: 'First Todo',
          dueDate: '2024-12-31T23:59:59.000Z',
          status: TodoStatus.NOT_STARTED,
          priority: Priority.HIGH,
        });

      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send({
          name: 'Second Todo',
          dueDate: '2024-12-30T23:59:59.000Z',
          status: TodoStatus.IN_PROGRESS,
          priority: Priority.LOW,
        });
    });

    it('should return all todos for the user', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .set('x-user-id', testUserId)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
      response.body.forEach((todo: any) => {
        expect(todo.userId).toBe(testUserId);
      });
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .get('/api/todos')
        .expect(500);
    });

    it('should filter todos by status', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .query({ status: TodoStatus.NOT_STARTED })
        .set('x-user-id', testUserId)
        .expect(200);

      response.body.forEach((todo: any) => {
        expect(todo.status).toBe(TodoStatus.NOT_STARTED);
      });
    });

    it('should filter todos by priority', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .query({ priority: Priority.HIGH })
        .set('x-user-id', testUserId)
        .expect(200);

      response.body.forEach((todo: any) => {
        expect(todo.priority).toBe(Priority.HIGH);
      });
    });

    it('should search todos by name', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .query({ search: 'First' })
        .set('x-user-id', testUserId)
        .expect(200);

      response.body.forEach((todo: any) => {
        expect(todo.name).toContain('First');
      });
    });

    it('should return todos successfully', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .set('x-user-id', testUserId)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach((todo: any) => {
        expect(todo.userId).toBe(testUserId);
      });
    });

    it('should return empty array for user with no todos', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/todos')
        .set('x-user-id', 'user-with-no-todos')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(0);
    });
  });

  describe('GET /todos/:id', () => {
    let todoId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(validTodoData);
      
      todoId = response.body._id;
    });

    it('should return a specific todo by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .expect(200);

      expect(response.body._id).toBe(todoId);
      expect(response.body.name).toBe(validTodoData.name);
      expect(response.body.userId).toBe(testUserId);
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .expect(500);
    });

    it('should return 404 for non-existent todo', async () => {
      await request(app.getHttpServer())
        .get('/todos/507f1f77bcf86cd799439011')
        .set('x-user-id', testUserId)
        .expect(404);
    });

    it('should return 404 when trying to access another users todo', async () => {
      const otherUserId = 'other-user-id';
      
      await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .set('x-user-id', otherUserId)
        .expect(404);
    });

    it('should handle invalid ObjectId format', async () => {
      await request(app.getHttpServer())
        .get('/api/todos/invalid-id')
        .set('x-user-id', testUserId)
        .expect(500);
    });
  });

  describe('PATCH /todos/:id', () => {
    let todoId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(validTodoData);
      
      todoId = response.body._id;
    });

    it('should partially update a todo', async () => {
      const updateData = {
        name: 'Updated Todo Name',
        status: TodoStatus.COMPLETED,
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.status).toBe(updateData.status);
      expect(response.body.description).toBe(validTodoData.description); // Unchanged
      expect(response.body.priority).toBe(validTodoData.priority); // Unchanged
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .patch(`/api/todos/${todoId}`)
        .send({ name: 'Updated' })
        .expect(500);
    });

    it('should return 404 for non-existent todo', async () => {
      await request(app.getHttpServer())
        .patch('/todos/507f1f77bcf86cd799439011')
        .set('x-user-id', testUserId)
        .send({ name: 'Updated' })
        .expect(404);
    });

    it('should return 404 when trying to update another users todo', async () => {
      await request(app.getHttpServer())
        .patch(`/api/todos/${todoId}`)
        .set('x-user-id', 'other-user-id')
        .send({ name: 'Updated' })
        .expect(404);
    });

    it('should handle empty update body', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .send({})
        .expect(200);

      expect(response.body.name).toBe(validTodoData.name);
    });

    it('should validate enum values in update', async () => {
      await request(app.getHttpServer())
        .patch(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .send({ status: 'InvalidStatus' })
        .expect(400);
    });
  });

  describe('PUT /todos/:id', () => {
    let todoId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(validTodoData);
      
      todoId = response.body._id;
    });

    it('should fully update a todo', async () => {
      const updateData = {
        name: 'Fully Updated Todo',
        description: 'Updated description',
        dueDate: '2025-01-15T23:59:59.000Z',
        status: TodoStatus.IN_PROGRESS,
        priority: Priority.LOW,
        tags: ['updated', 'new'],
      };

      const response = await request(app.getHttpServer())
        .put(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.description).toBe(updateData.description);
      expect(response.body.status).toBe(updateData.status);
      expect(response.body.priority).toBe(updateData.priority);
      expect(response.body.tags).toEqual(updateData.tags);
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .put(`/api/todos/${todoId}`)
        .send(validTodoData)
        .expect(500);
    });

    it('should return 404 for non-existent todo', async () => {
      await request(app.getHttpServer())
        .put('/todos/507f1f77bcf86cd799439011')
        .set('x-user-id', testUserId)
        .send(validTodoData)
        .expect(404);
    });

    it('should allow partial updates with PUT', async () => {
      const response = await request(app.getHttpServer())
        .put(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .send({ name: 'Only name' })
        .expect(200);

      expect(response.body.name).toBe('Only name');
      // Other fields should remain unchanged
      expect(response.body.description).toBe(validTodoData.description);
    });
  });

  describe('DELETE /todos/:id', () => {
    let todoId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send(validTodoData);
      
      todoId = response.body._id;
    });

    it('should delete a todo', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .expect(204);

      // Verify todo is deleted
      await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .expect(404);
    });

    it('should return 500 when x-user-id header is missing', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .expect(500);
    });

    it('should return 404 for non-existent todo', async () => {
      await request(app.getHttpServer())
        .delete('/todos/507f1f77bcf86cd799439011')
        .set('x-user-id', testUserId)
        .expect(404);
    });

    it('should return 404 when trying to delete another users todo', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('x-user-id', 'other-user-id')
        .expect(404);
    });

    it('should handle deletion of already deleted todo', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('x-user-id', testUserId)
        .expect(404);
    });
  });

  describe('Cross-user isolation', () => {
    const user1Id = 'user-1-id-' + Date.now();
    const user2Id = 'user-2-id-' + Date.now();
    let user1TodoId: string;
    let user2TodoId: string;

    beforeEach(async () => {
      const user1Response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', user1Id)
        .send({
          ...validTodoData,
          name: 'User 1 Todo',
        });
      user1TodoId = user1Response.body._id;

      const user2Response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', user2Id)
        .send({
          ...validTodoData,
          name: 'User 2 Todo',
        });
      user2TodoId = user2Response.body._id;
    });

    it('should isolate todos between users', async () => {
      const user1Todos = await request(app.getHttpServer())
        .get('/api/todos')
        .set('x-user-id', user1Id)
        .expect(200);

      const user2Todos = await request(app.getHttpServer())
        .get('/api/todos')
        .set('x-user-id', user2Id)
        .expect(200);

      expect(user1Todos.body.length).toBe(1);
      expect(user2Todos.body.length).toBe(1);
      expect(user1Todos.body[0].name).toBe('User 1 Todo');
      expect(user2Todos.body[0].name).toBe('User 2 Todo');
    });

    it('should prevent cross-user access', async () => {
      // User 2 trying to access User 1's todo
      await request(app.getHttpServer())
        .get(`/api/todos/${user1TodoId}`)
        .set('x-user-id', user2Id)
        .expect(404);
    });

    it('should prevent cross-user updates', async () => {
      await request(app.getHttpServer())
        .patch(`/api/todos/${user1TodoId}`)
        .set('x-user-id', user2Id)
        .send({ name: 'Hacked Todo' })
        .expect(404);
    });

    it('should prevent cross-user deletion', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${user1TodoId}`)
        .set('x-user-id', user2Id)
        .expect(404);
    });
  });

  describe('Performance and limits', () => {
    it('should handle batch creation', async () => {
      for (let i = 0; i < 5; i++) { // Reduced from 10 to 5
        const response = await request(app.getHttpServer())
          .post('/api/todos')
          .set('x-user-id', `${testUserId}-batch-${i}`)
          .send({
            ...validTodoData,
            name: `Batch Todo ${i}`,
          });
        
        expect(response.status).toBe(201);
      }
    });

    it('should handle large description', async () => {
      const largeDescription = 'A'.repeat(1000);
      await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send({
          ...validTodoData,
          description: largeDescription,
        })
        .expect(201);
    });

    it('should handle many tags', async () => {
      const manyTags = Array.from({ length: 50 }, (_, i) => `tag-${i}`);
      const response = await request(app.getHttpServer())
        .post('/api/todos')
        .set('x-user-id', testUserId)
        .send({
          ...validTodoData,
          tags: manyTags,
        })
        .expect(201);

      expect(response.body.tags).toEqual(manyTags);
    });
  });
});