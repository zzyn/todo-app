import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Root endpoint GET /', () => {
    it('should return 200 status and "Hello World!"', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });

    it('should return content-type header', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Content-Type', /text/);
    });

    it('should return a non-empty response', async () => {
      const response = await request(app.getHttpServer()).get('/');
      
      expect(response.status).toBe(200);
      expect(response.text).toBeTruthy();
      expect(response.text.length).toBeGreaterThan(0);
    });

    it('should return exactly "Hello World!"', async () => {
      const response = await request(app.getHttpServer()).get('/');
      
      expect(response.status).toBe(200);
      expect(response.text).toBe('Hello World!');
    });

    it('should handle multiple consecutive requests', async () => {
      for (let i = 0; i < 5; i++) {
        const response = await request(app.getHttpServer()).get('/');
        expect(response.status).toBe(200);
        expect(response.text).toBe('Hello World!');
      }
    });

    it('should have consistent response format across requests', async () => {
      const response1 = await request(app.getHttpServer()).get('/');
      const response2 = await request(app.getHttpServer()).get('/');

      expect(response1.status).toBe(response2.status);
      expect(response1.text).toBe(response2.text);
      expect(response1.headers['content-type']).toBe(response2.headers['content-type']);
    });
  });

  describe('HTTP Methods', () => {
    it('should return 404 for POST to root endpoint', () => {
      return request(app.getHttpServer())
        .post('/')
        .expect(404);
    });

    it('should return 404 for PUT to root endpoint', () => {
      return request(app.getHttpServer())
        .put('/')
        .expect(404);
    });

    it('should return 404 for DELETE to root endpoint', () => {
      return request(app.getHttpServer())
        .delete('/')
        .expect(404);
    });

    it('should return 404 for PATCH to root endpoint', () => {
      return request(app.getHttpServer())
        .patch('/')
        .expect(404);
    });

    it('should return 200 for HEAD to root endpoint', () => {
      return request(app.getHttpServer())
        .head('/')
        .expect(200);
    });
  });

  describe('Invalid endpoints', () => {
    it('should return 404 for non-existent endpoint', () => {
      return request(app.getHttpServer())
        .get('/nonexistent')
        .expect(404);
    });

    it('should return 404 for nested path', () => {
      return request(app.getHttpServer())
        .get('/api/test')
        .expect(404);
    });

    it('should return 200 for empty path (treated as root)', () => {
      return request(app.getHttpServer())
        .get('')
        .expect(200)
        .expect('Hello World!');
    });
  });

  describe('Application lifecycle', () => {
    it('should handle requests after initialization', async () => {
      const response = await request(app.getHttpServer()).get('/');
      expect(response.status).toBe(200);
    });

    it('should maintain consistent behavior across app lifecycle', async () => {
      // Make multiple requests to test stability
      for (let i = 0; i < 3; i++) {
        const response = await request(app.getHttpServer()).get('/');
        expect(response.status).toBe(200);
        expect(response.text).toBe('Hello World!');
      }
    });
  });

  describe('Error handling', () => {
    it('should handle malformed requests gracefully', async () => {
      const response = await request(app.getHttpServer())
        .get('/')
        .set('Invalid-Header', 'invalid value');
      
      expect(response.status).toBe(200);
      expect(response.text).toBe('Hello World!');
    });

    it('should ignore request body for GET requests', async () => {
      const response = await request(app.getHttpServer())
        .get('/')
        .send({ data: 'should be ignored' });
      
      expect(response.status).toBe(200);
      expect(response.text).toBe('Hello World!');
    });

    it('should ignore query parameters', async () => {
      const response = await request(app.getHttpServer())
        .get('/')
        .query({ param: 'value', another: 'test' });
      
      expect(response.status).toBe(200);
      expect(response.text).toBe('Hello World!');
    });
  });

  describe('Response headers', () => {
    it('should include necessary headers', async () => {
      const response = await request(app.getHttpServer()).get('/');
      
      expect(response.headers).toHaveProperty('content-type');
      expect(response.headers['content-type']).toMatch(/text/);
    });

    it('should include cache headers by default', async () => {
      const response = await request(app.getHttpServer()).get('/');
      
      // NestJS adds ETag headers by default
      expect(response.headers).toHaveProperty('etag');
    });
  });

  describe('Performance', () => {
    it('should respond within reasonable time', async () => {
      const start = Date.now();
      await request(app.getHttpServer()).get('/');
      const duration = Date.now() - start;
      
      expect(duration).toBeLessThan(1000); // Should respond within 1 second
    });

    it('should handle sequential requests quickly', async () => {
      const sequentialRequests = 5;
      const startTime = Date.now();
      
      for (let i = 0; i < sequentialRequests; i++) {
        const response = await request(app.getHttpServer()).get('/');
        expect(response.status).toBe(200);
        expect(response.text).toBe('Hello World!');
      }
      
      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
    });
  });
});
