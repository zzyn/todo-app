import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('controller initialization', () => {
    it('should be properly instantiated', () => {
      expect(appController).toBeDefined();
      expect(appController).toBeInstanceOf(AppController);
    });

    it('should have AppService injected', () => {
      expect(appService).toBeDefined();
      expect(appService).toBeInstanceOf(AppService);
    });

    it('should have getHello method', () => {
      expect(typeof appController.getHello).toBe('function');
    });
  });

  describe('getHello', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });

    it('should return a string', () => {
      const result = appController.getHello();
      expect(typeof result).toBe('string');
    });

    it('should delegate to AppService.getHello()', () => {
      const appServiceSpy = jest.spyOn(appService, 'getHello');
      appController.getHello();
      expect(appServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return the exact result from AppService', () => {
      const expectedResult = 'Hello World!';
      jest.spyOn(appService, 'getHello').mockReturnValue(expectedResult);
      
      const result = appController.getHello();
      
      expect(result).toBe(expectedResult);
    });

    it('should not return null or undefined', () => {
      const result = appController.getHello();
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('should not be an empty string', () => {
      const result = appController.getHello();
      expect(result).not.toBe('');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return consistent results on multiple calls', () => {
      const result1 = appController.getHello();
      const result2 = appController.getHello();
      const result3 = appController.getHello();

      expect(result1).toBe(result2);
      expect(result2).toBe(result3);
      expect(result1).toBe('Hello World!');
    });

    it('should handle service method changes correctly', () => {
      const customMessage = 'Custom message from service';
      jest.spyOn(appService, 'getHello').mockReturnValue(customMessage);
      
      const result = appController.getHello();
      
      expect(result).toBe(customMessage);
    });
  });

  describe('dependency injection', () => {
    it('should fail without AppService provider', async () => {
      await expect(
        Test.createTestingModule({
          controllers: [AppController],
        }).compile()
      ).rejects.toThrow();
    });

    it('should work with mock AppService', async () => {
      const mockAppService = {
        getHello: jest.fn().mockReturnValue('Mocked Hello'),
      };

      const module: TestingModule = await Test.createTestingModule({
        controllers: [AppController],
        providers: [
          {
            provide: AppService,
            useValue: mockAppService,
          },
        ],
      }).compile();

      const controller = module.get<AppController>(AppController);
      expect(controller.getHello()).toBe('Mocked Hello');
    });
  });

  describe('error handling', () => {
    it('should handle service errors gracefully', async () => {
      const errorService = {
        getHello: jest.fn().mockImplementation(() => {
          throw new Error('Service error');
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        controllers: [AppController],
        providers: [
          {
            provide: AppService,
            useValue: errorService,
          },
        ],
      }).compile();

      const controller = module.get<AppController>(AppController);
      
      expect(() => controller.getHello()).toThrow('Service error');
    });
  });
});
