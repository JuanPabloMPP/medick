import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-agenda-medica',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './agenda-medica.html',
  styleUrl: './agenda-medica.css',
})
export class AgendaMedica {
  readonly authService = inject(AuthService);

  selectedView = signal<'dia' | 'semana' | 'mes'>('semana');
  showSidePanel = signal(true);
  notification = signal<string | null>(null);

  setView(mode: 'dia' | 'semana' | 'mes'): void {
    this.selectedView.set(mode);
  }

  toggleSidePanel(): void {
    this.showSidePanel.update((v) => !v);
  }

  callPatient(name: string): void {
    this.notification.set(`Llamando a consulta a ${name}...`);
    setTimeout(() => this.notification.set(null), 4000);
  }

  sendReminder(name: string): void {
    this.notification.set(`Recordatorio WhatsApp enviado a ${name}.`);
    setTimeout(() => this.notification.set(null), 4000);
  }

  applyBlock(): void {
    this.notification.set(`Bloqueo de horario aplicado con éxito.`);
    setTimeout(() => this.notification.set(null), 4000);
  }
}
