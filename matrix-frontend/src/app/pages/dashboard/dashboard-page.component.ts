import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { MatrixService, QrResponse } from '../../services/matrix.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
})
export class DashboardPageComponent {
  // ── Estado de la UI ──────────────────────────────────────
  loading = signal(false);
  errorMsg = signal('');
  result = signal<QrResponse | null>(null);

  // ── Editor de matriz ─────────────────────────────────────
  rows = 3;
  cols = 3;
  matrixInput: number[][] = this.buildMatrix(3, 3);

  // Ejemplo clásico para cargar rápido
  readonly EXAMPLE = [[12, -51, 4], [6, 167, -68], [-4, 24, -41]];

  constructor(
    private auth: AuthService,
    private matrixSvc: MatrixService,
    private router: Router
  ) {}

  /** Reconstruye la matriz cuando cambia el tamaño */
  onDimensionChange(): void {
    this.matrixInput = this.buildMatrix(this.rows, this.cols);
    this.result.set(null);
    this.errorMsg.set('');
  }

  /** Carga la matriz de ejemplo */
  loadExample(): void {
    this.rows = 3;
    this.cols = 3;
    this.matrixInput = this.EXAMPLE.map(r => [...r]);
    this.result.set(null);
    this.errorMsg.set('');
  }

  /** Trackby para *ngFor en la tabla */
  trackRow(i: number): number { return i; }
  trackCol(j: number): number { return j; }

  /** Envía la matriz a la API Go */
  compute(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.result.set(null);

    this.matrixSvc.computeQR(this.matrixInput).subscribe({
      next: res => {
        this.result.set(res);
        this.loading.set(false);
      },
      error: err => {
        if (err.status === 401) {
          this.auth.logout();
          this.router.navigate(['/login']);
          return;
        }
        this.errorMsg.set(err.error?.error ?? 'Error al procesar la matriz');
        this.loading.set(false);
      },
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  /** Formatea un número a 6 decimales máximo, sin ceros innecesarios */
  fmt(n: number): string {
    return parseFloat(n.toFixed(6)).toString();
  }

  /** Genera keys de columnas para el índice de la tabla */
  colIndices(mat: number[][]): number[] {
    return mat[0] ? Array.from({ length: mat[0].length }, (_, i) => i) : [];
  }

  private buildMatrix(r: number, c: number): number[][] {
    return Array.from({ length: r }, () => Array(c).fill(0));
  }
}
