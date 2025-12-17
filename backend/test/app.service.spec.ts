import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from '../src/app.service';

describe('AppService', () => {
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    appService = app.get<AppService>(AppService);
  });

  describe('getHello', () => {
    it('should return "Hello World!"', () => {
      expect(appService.getHello()).toBe('Hello World!');
    });

    it('should return a string', () => {
      const result = appService.getHello();
      expect(typeof result).toBe('string');
    });

    it('should return the exact expected message', () => {
      const result = appService.getHello();
      expect(result).toEqual('Hello World!');
    });

    it('should not return null or undefined', () => {
      const result = appService.getHello();
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('should not be an empty string', () => {
      const result = appService.getHello();
      expect(result).not.toBe('');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('service initialization', () => {
    it('should be properly instantiated', () => {
      expect(appService).toBeDefined();
      expect(appService).toBeInstanceOf(AppService);
    });

    it('should have getHello method', () => {
      expect(typeof appService.getHello).toBe('function');
    });
  });

  describe('multiple calls consistency', () => {
    it('should return consistent results on multiple calls', () => {
      const result1 = appService.getHello();
      const result2 = appService.getHello();
      const result3 = appService.getHello();

      expect(result1).toBe(result2);
      expect(result2).toBe(result3);
      expect(result1).toBe('Hello World!');
    });

    it('should not have side effects', () => {
      const initialCall = appService.getHello();
      // Multiple calls should not affect the result
      for (let i = 0; i < 5; i++) {
        appService.getHello();
      }
      const finalCall = appService.getHello();

      expect(initialCall).toBe(finalCall);
    });
  });
});