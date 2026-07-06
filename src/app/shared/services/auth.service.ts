import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Session } from '../models/user.model';

interface AuthApiResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: Session;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private readonly apiUrl = '/api/auth';
  private readonly sessionKey = 'manu_session';
  private readonly tokenKey = 'manu_jwt_token';

  async login(identifier: string, password: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!identifier || !password) {
        return { success: false, message: 'Completa usuario/correo y contraseña' };
      }

      const response = await firstValueFrom(
        this.http.post<AuthApiResponse>(`${this.apiUrl}/login`, {
          identifier: identifier.trim(),
          password: password.trim()
        })
      );

      this.saveAuthData(response);
      return { success: response.success, message: response.message };
    } catch (error: any) {
      return {
        success: false,
        message: error?.error?.message || 'Correo o contraseña incorrectos'
      };
    }
  }

  async register(username: string, email: string, password: string): Promise<{ success: boolean; message: string }> {
    try {
      if (!username || !email || !password) {
        return { success: false, message: 'Completa todos los campos' };
      }

      if (password.length < 6) {
        return { success: false, message: 'La contraseña debe tener mínimo 6 caracteres' };
      }

      const response = await firstValueFrom(
        this.http.post<AuthApiResponse>(`${this.apiUrl}/register`, {
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim()
        })
      );

      this.saveAuthData(response);
      return { success: response.success, message: response.message };
    } catch (error: any) {
      return {
        success: false,
        message: error?.error?.message || 'No se pudo registrar. Revisa el correo o la contraseña'
      };
    }
  }

  async changePassword(_username: string, email: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    if (!email || !newPassword) {
      return { success: false, message: 'Ingresa correo y nueva contraseña' };
    }

    return {
      success: false,
      message: 'Para esta versión JWT, el cambio de contraseña se gestiona desde el backend como mejora futura'
    };
  }

  async validateToken(): Promise<boolean> {
    try {
      const token = this.getToken();

      if (!token) return false;

      const response = await firstValueFrom(
        this.http.get<AuthApiResponse>(`${this.apiUrl}/me`, {
          headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
        })
      );

      if (response.user) {
        this.saveSession(response.user);
      }

      return response.success;
    } catch (error) {
      this.clearSession();
      return false;
    }
  }

  async logout(): Promise<void> {
    this.clearSession();
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!localStorage.getItem(this.sessionKey);
  }

  getSession(): Session | null {
    const saved = localStorage.getItem(this.sessionKey);

    if (!saved) return null;

    try {
      return JSON.parse(saved) as Session;
    } catch (error) {
      this.clearSession();
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private saveAuthData(response: AuthApiResponse): void {
    if (response.token) {
      localStorage.setItem(this.tokenKey, response.token);
    }

    if (response.user) {
      this.saveSession(response.user);
    }
  }

  private saveSession(session: Session): void {
    localStorage.setItem(this.sessionKey, JSON.stringify(session));
  }

  private clearSession(): void {
    localStorage.removeItem(this.sessionKey);
    localStorage.removeItem(this.tokenKey);
  }
}
