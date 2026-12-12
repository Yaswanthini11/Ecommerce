import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { TokenService } from './token.service';

describe('Authentication and Admin Guards', () => {
  let tokenService: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    getToken: ReturnType<typeof vi.fn>;
    getRole: ReturnType<typeof vi.fn>;
    removeToken: ReturnType<typeof vi.fn>;
  };
  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    tokenService = {
      isLoggedIn: vi.fn(),
      getToken: vi.fn(),
      getRole: vi.fn(),
      removeToken: vi.fn()
    };
    router = {
      createUrlTree: vi.fn((url: string[]) => url)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: TokenService, useValue: tokenService },
        { provide: Router, useValue: router }
      ]
    });
  });

  function runGuard(
    guard: typeof authGuard
  ): unknown {
    return TestBed.runInInjectionContext(() =>
      guard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      ));
  }

  it('redirects unauthenticated users to login', () => {
    tokenService.isLoggedIn.mockReturnValue(false);

    expect(runGuard(authGuard)).toEqual(['/login']);
  });

  it('allows authenticated customers to access customer routes', () => {
    tokenService.isLoggedIn.mockReturnValue(true);

    expect(runGuard(authGuard)).toBe(true);
  });

  it('redirects customers away from admin routes', () => {
    tokenService.isLoggedIn.mockReturnValue(true);
    tokenService.getToken.mockReturnValue('valid.token');
    tokenService.getRole.mockReturnValue('Customer');

    expect(runGuard(adminGuard)).toEqual(['/customer']);
  });

  it('allows admins to access admin routes', () => {
    tokenService.isLoggedIn.mockReturnValue(true);
    tokenService.getToken.mockReturnValue('valid.token');
    tokenService.getRole.mockReturnValue('Admin');

    expect(runGuard(adminGuard)).toBe(true);
  });

  it('redirects invalid or expired tokens to login', () => {
    tokenService.isLoggedIn.mockReturnValue(false);
    tokenService.getToken.mockReturnValue('expired.token');

    expect(runGuard(adminGuard)).toEqual(['/login']);
  });
});
