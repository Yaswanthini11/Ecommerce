import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../core/auth.service';
import { Login } from './login';

describe('Login', () => {
  let component: Login;

  beforeEach(() => {
    const authService = { login: vi.fn() };
    const router = { navigate: vi.fn(), parseUrl: vi.fn() };
    const route = {
      snapshot: {
        queryParamMap: {
          get: vi.fn(() => null)
        }
      }
    };

    component = new Login(
      authService as unknown as AuthService,
      router as unknown as Router,
      route as unknown as ActivatedRoute
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
