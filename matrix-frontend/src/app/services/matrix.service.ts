import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface QrStats {
  max: number;
  min: number;
  average: number;
  total_sum: number;
  is_Q_diagonal: boolean;
  is_R_diagonal: boolean;
}

export interface QrResponse {
  Q: number[][];
  R: number[][];
  stats: QrStats;
}

@Injectable({ providedIn: 'root' })
export class MatrixService {
  private readonly api = environment.goApiUrl;

  constructor(private http: HttpClient, private auth: AuthService) {}

  /**
   * Envía la matriz a POST /qr en la API Go con el JWT en el header.
   * @param matrix Array de arrays de números
   */
  computeQR(matrix: number[][]): Observable<QrResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.auth.getToken()}`,
    });
    return this.http.post<QrResponse>(
      `${this.api}/qr`,
      { matrix },
      { headers }
    );
  }
}
