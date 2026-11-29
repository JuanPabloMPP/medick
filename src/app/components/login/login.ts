import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, Gender } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly authService = inject(AuthService);
  private router = inject(Router);

  // Form Signals
  genero = signal<Gender>('femenino');
  nombre = signal('Sarah Jenkins');
  email = signal('sarah.jenkins@medick.com');
  especialidad = signal('Cardiología Clínica');
  password = signal('••••••••••••');
  rememberMe = signal(true);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  setGender(gender: string | Gender): void {
    const g = (gender === 'masculino' ? 'masculino' : 'femenino') as Gender;
    this.genero.set(g);
  }

  selectQuickDoctor(
    nombre: string,
    especialidad: string,
    email: string,
    genero: Gender
  ): void {
    this.nombre.set(nombre);
    this.especialidad.set(especialidad);
    this.email.set(email);
    this.genero.set(genero);
  }

  onSubmit(): void {
    if (!this.nombre().trim()) {
      this.errorMessage.set('Por favor ingresa tu nombre de profesional.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    setTimeout(() => {
      this.authService.login({
        name: this.nombre().trim(),
        email: this.email().trim(),
        role: this.especialidad().trim(),
        gender: this.genero(),
      });
      this.isLoading.set(false);
      this.router.navigate(['/dashboard']);
    }, 600);
  }
}
