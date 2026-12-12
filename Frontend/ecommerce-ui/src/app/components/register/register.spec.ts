
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/auth.service';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let authService: { register: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authService = { register: vi.fn() };
    router = { navigate: vi.fn() };

    component = new Register(
      authService as unknown as AuthService,
      router as unknown as Router
    );
  });

  it('creates the register component', () => {
    expect(component).toBeTruthy();
  });

  it('registers successfully and navigates to login', () => {
    authService.register.mockReturnValue(of({
      token: 'test-token',
      role: 'Customer'
    }));

    component.onRegister();

    expect(authService.register).toHaveBeenCalledWith(component.registerData);
    expect(component.successMessage).toBe('Registration successful!');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('shows an error when registration fails', () => {
    authService.register.mockReturnValue(throwError(() => ({
      error: { message: 'Email already exists.' }
    })));

    component.onRegister();

    expect(component.errorMessage).toBe('Email already exists.');
  });
});
