import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { OperatorFunction } from 'rxjs';
import { TokenService } from './token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const token = tokenService.getToken();

  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedRequest).pipe(handleError(tokenService));
  }

  return next(req).pipe(handleError(tokenService));
};

function handleError<T>(
  tokenService: TokenService
): OperatorFunction<HttpEvent<T>, HttpEvent<T>> {
  return catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse &&
        error.status === 401) {
      tokenService.removeToken();
    }
    return throwError(() => error);
  });
}