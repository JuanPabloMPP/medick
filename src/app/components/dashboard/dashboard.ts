import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  readonly authService = inject(AuthService);
  private router = inject(Router);

  activeMode = signal<'presencial' | 'telemedicina'>('presencial');
  notification = signal<string | null>(null);

  setMode(mode: 'presencial' | 'telemedicina'): void {
    this.activeMode.set(mode);
  }

  showToast(message: string): void {
    this.notification.set(message);
    setTimeout(() => this.notification.set(null), 4000);
  }

  iniciarConsulta(paciente: string): void {
    this.showToast(`Iniciando consulta para ${paciente}...`);
    setTimeout(() => {
      this.router.navigate(['/historia-clinica']);
    }, 1200);
  }

  llamarPaciente(paciente: string): void {
    this.showToast(`Llamando a sala a ${paciente}`);
  }

  abrirAccionRapida(tipo: string): void {
    this.showToast(`Módulo de ${tipo} listo para emitir`);
  }
}
