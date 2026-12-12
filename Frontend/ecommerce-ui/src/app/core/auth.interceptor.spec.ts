import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { TokenService } from './token.service';

describe('Auth HTTP Interceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let tokenService: {
    getToken: ReturnType<typeof vi.fn>;
    removeToken: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    tokenService = {
      getToken: vi.fn(),
      removeToken: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: TokenService, useValue: tokenService }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('attaches the JWT to authorized requests', () => {
    tokenService.getToken.mockReturnValue('test-token');

    http.get('/api/Cart').subscribe();
    const request = httpTesting.expectOne('/api/Cart');

    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer test-token');
    request.flush({});
  });

  it('leaves requests without a token unchanged', () => {
    tokenService.getToken.mockReturnValue(null);

    http.get('/api/Products').subscribe();
    const request = httpTesting.expectOne('/api/Products');

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush([]);
  });

  it('removes the token after HTTP 401', async () => {
    tokenService.getToken.mockReturnValue('expired-token');
    const result = firstValueFrom(http.get('/api/Cart'));

    const request = httpTesting.expectOne('/api/Cart');
    request.flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );

    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(tokenService.removeToken).toHaveBeenCalledOnce();
  });

  it('passes HTTP 403 responses through', async () => {
    tokenService.getToken.mockReturnValue('customer-token');
    const result = firstValueFrom(http.get('/api/Dashboard/summary'));

    const request =
      httpTesting.expectOne('/api/Dashboard/summary');
    request.flush(
      { message: 'Forbidden' },
      { status: 403, statusText: 'Forbidden' }
    );

    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(tokenService.removeToken).not.toHaveBeenCalled();
  });
});
