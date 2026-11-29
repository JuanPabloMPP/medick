import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-historia-clinica',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './historia-clinica.html',
  styleUrl: './historia-clinica.css',
})
export class HistoriaClinica {
  readonly authService = inject(AuthService);

  showModal = signal(false);
  activeTab = signal('soap');
  timelineFilter = signal<'todos' | 'cardiologia' | 'laboratorio'>('todos');
  notification = signal<string | null>(null);

  diagnosticos = signal<string[]>([
    '[I10] Hipertensión Esencial (Primaria)',
    '[E11.9] Diabetes Mellitus Tipo 2'
  ]);

  newDiagnosisInput = signal('');

  // Form Fields
  subjetivoText = signal('');
  objetivoText = signal('');
  planText = signal('');

  showToast(message: string): void {
    this.notification.set(message);
    setTimeout(() => this.notification.set(null), 4000);
  }

  openModal(): void {
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveExpressNote(): void {
    this.closeModal();
    this.showToast('Evolución de urgencia registrada correctamente en el expediente.');
  }

  firmarEvolucion(): void {
    this.showToast('Evolución SOAP firmada y consolidada con token criptográfico.');
  }

  guardarBorrador(): void {
    this.showToast('Borrador de evolución guardado.');
  }

  removeDiagnosis(index: number): void {
    this.diagnosticos.update(list => list.filter((_, i) => i !== index));
  }

  addDiagnosis(): void {
    const val = this.newDiagnosisInput().trim();
    if (val) {
      this.diagnosticos.update(list => [...list, val]);
      this.newDiagnosisInput.set('');
      this.showToast(`Diagnóstico añadido: ${val}`);
    }
  }

  setTimelineFilter(filter: 'todos' | 'cardiologia' | 'laboratorio'): void {
    this.timelineFilter.set(filter);
  }

  printRecord(): void {
    window.print();
  }

  downloadPdf(): void {
    this.showToast('Generando Historial Clínico Completo en PDF...');
  }
}
