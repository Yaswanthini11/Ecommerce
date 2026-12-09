
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  LoginRequest,
  AuthResponse,
  RegisterRequest
} from '../models/auth.model';

import { TokenService } from './token.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly api = 'http://localhost:5080/api/Auth';

  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {}

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.api}/register`,
      data
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.api}/login`,
      data
    ).pipe(
      tap(response => this.tokenService.saveToken(response.token))
    );
  }

  // Check whether the customer is logged in.
  isLoggedIn(): boolean {
    return this.tokenService.isLoggedIn();
  }

  logout(): void {
    this.tokenService.removeToken();
  }
}
