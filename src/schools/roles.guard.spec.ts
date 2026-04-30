import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

const ctx = (user: unknown, required: string[] | undefined): ExecutionContext => {
  const reflector = new Reflector();
  jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(required);
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
    getHandler: () => null,
    getClass: () => null,
    _reflector: reflector,
  } as unknown as ExecutionContext & { _reflector: Reflector };
};

describe('RolesGuard', () => {
  it('allows when no roles are required', () => {
    const c = ctx({ role: 'student' }, undefined);
    const guard = new RolesGuard((c as any)._reflector);
    expect(guard.canActivate(c)).toBe(true);
  });

  it('allows when user role matches', () => {
    const c = ctx({ role: 'admin' }, ['admin']);
    const guard = new RolesGuard((c as any)._reflector);
    expect(guard.canActivate(c)).toBe(true);
  });

  it('throws ForbiddenException when user role does not match', () => {
    const c = ctx({ role: 'teacher' }, ['admin']);
    const guard = new RolesGuard((c as any)._reflector);
    expect(() => guard.canActivate(c)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when no user', () => {
    const c = ctx(undefined, ['admin']);
    const guard = new RolesGuard((c as any)._reflector);
    expect(() => guard.canActivate(c)).toThrow(ForbiddenException);
  });
});
