
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private readonly tokenKey = 'auth_token';

  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      const payload = this.getPayload(token);
      if (payload.exp) {
        return payload.exp * 1000 > Date.now();
      }
      return true;
    } catch {
      this.removeToken();
      return false;
    }
  }

  getRole(): string | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      const payload = this.getPayload(token);
      if (payload.exp && payload.exp * 1000 <= Date.now()) {
        return null;
      }

      return payload['role'] ||
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        null;

    } catch {
      return null;
    }
  }

  private getPayload(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format.');
    }

    return JSON.parse(
      atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    );
  }
}
