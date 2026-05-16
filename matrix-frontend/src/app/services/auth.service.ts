import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'qr_jwt_token';
  private readonly api = environment.goApiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Llama a POST /login en la API Go y guarda el token en localStorage.
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.api}/login`, credentials)
      .pipe(tap(res => localStorage.setItem(this.TOKEN_KEY, res.token)));
  }

  /** Elimina el token y cierra sesión. */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  /** Retorna el token almacenado o null si no hay sesión. */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /** True si hay un token guardado (no verifica expiración). */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
