import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: Reflector;

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  const createMockContext = (handler?: any, isPublic = false) => {
    const context = {
      getHandler: () => handler || (() => {}),
      getClass: () => class {} as any,
    } as ExecutionContext;

    mockReflector.getAllAndOverride.mockReturnValue(isPublic);

    return context;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canActivate', () => {
    it('should return true for public routes', async () => {
      const handler = () => {};
      const handlerClass = class {};
      const context = {
        getHandler: () => handler,
        getClass: () => handlerClass,
      } as ExecutionContext;

      mockReflector.getAllAndOverride.mockReturnValue(true);

      const result = await guard.canActivate(context);

      expect(mockReflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
        handler,
        handlerClass,
      ]);
      expect(result).toBe(true);
    });

    it('should call parent canActivate for protected routes', async () => {
      const handler = () => {};
      const handlerClass = class {};
      const context = {
        getHandler: () => handler,
        getClass: () => handlerClass,
      } as ExecutionContext;

      mockReflector.getAllAndOverride.mockReturnValue(false);
      const parentCanActivate = jest.spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), 'canActivate');

      parentCanActivate.mockResolvedValue(true);

      await guard.canActivate(context);

      expect(mockReflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
        handler,
        handlerClass,
      ]);

      parentCanActivate.mockRestore();
    });
  });
});

