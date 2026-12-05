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

  authMode = signal<'login' | 'register'>('login');

  // Form Signals
  genero = signal<Gender>('femenino');
  nombre = signal('Sarah Jenkins');
  email = signal('sarah.jenkins@medick.com');
  especialidad = signal('Cardiología Clínica');
  password = signal('');
  rememberMe = signal(true);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  setAuthMode(mode: 'login' | 'register'): void {
    this.authMode.set(mode);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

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
    this.errorMessage.set(null);
  }

  async onSubmit(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (!this.email().trim()) {
      this.errorMessage.set('Por favor ingresa tu correo electrónico.');
      return;
    }

    if (!this.password() || this.password().length < 6) {
      this.errorMessage.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (this.authMode() === 'register' && !this.nombre().trim()) {
      this.errorMessage.set('Por favor ingresa tu nombre de profesional.');
      return;
    }

    this.isLoading.set(true);

    try {
      if (this.authMode() === 'register') {
        const res = await this.authService.registerWithEmail({
          name: this.nombre().trim(),
          email: this.email().trim(),
          password: this.password(),
          role: this.especialidad().trim(),
          gender: this.genero(),
        });

        if (!res.ok) {
          this.errorMessage.set(res.message ?? 'No se pudo crear la cuenta.');
          return;
        }

        if (res.needsEmailConfirmation) {
          this.successMessage.set(res.message ?? 'Cuenta creada. Revisa tu correo para confirmarla.');
          this.authMode.set('login');
          return;
        }

        await this.router.navigate(['/dashboard']);
        return;
      }

      const res = await this.authService.loginWithEmail({
        email: this.email().trim(),
        password: this.password(),
        fallbackName: this.nombre().trim(),
        fallbackRole: this.especialidad().trim(),
        fallbackGender: this.genero(),
      });

      if (!res.ok) {
        this.errorMessage.set(res.message ?? 'No se pudo iniciar sesión.');
        return;
      }

      await this.router.navigate(['/dashboard']);
    } finally {
      this.isLoading.set(false);
    }
  }
}
