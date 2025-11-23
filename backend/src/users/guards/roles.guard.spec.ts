import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserRole } from '../../generated/prisma/enums';
import { ROLES_KEY } from '../decorators/roles.decorator';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  const createMockContext = (user: any, requiredRoles?: UserRole[]) => {
    const context = {
      getHandler: () => ({}),
      getClass: () => class {} as any,
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as ExecutionContext;

    mockReflector.getAllAndOverride.mockReturnValue(requiredRoles);

    return context;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canActivate', () => {
    it('should return true when no roles are required', () => {
      const context = createMockContext({ role: UserRole.ADMIN }, undefined);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
      expect(mockReflector.getAllAndOverride).toHaveBeenCalledWith(
        ROLES_KEY,
        expect.arrayContaining([expect.anything(), expect.anything()]),
      );
    });

    it('should return true when user has required role', () => {
      const context = createMockContext({ role: UserRole.ADMIN, email: 'admin@example.com' }, [
        UserRole.ADMIN,
      ]);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user does not have required role', () => {
      const context = createMockContext({ role: UserRole.STUDENT, email: 'student@example.com' }, [
        UserRole.ADMIN,
      ]);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
      expect(() => guard.canActivate(context)).toThrow('Access denied - requires one of: ADMIN');
    });

    it('should throw ForbiddenException when user is not present in request', () => {
      const context = createMockContext(null, [UserRole.ADMIN]);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
      expect(() => guard.canActivate(context)).toThrow('Access denied - authentication required');
    });

    it('should allow access when user role matches any of the required roles', () => {
      const context = createMockContext({ role: UserRole.STUDENT, email: 'student@example.com' }, [
        UserRole.ADMIN,
        UserRole.STUDENT,
      ]);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });
  });
});

