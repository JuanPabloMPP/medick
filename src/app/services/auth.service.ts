import { Injectable, signal, computed } from '@angular/core';

export type Gender = 'femenino' | 'masculino';

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  gender: Gender;
  avatarUrl?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isBrowser = typeof window !== 'undefined';

  isLoggedIn = signal<boolean>(false);
  currentUser = signal<UserProfile | null>(null);

  // Género del usuario activo ('femenino' o 'masculino')
  gender = computed<Gender>(() => this.currentUser()?.gender || 'femenino');

  // Tratamiento honorífico: 'Dr.' o 'Dra.'
  salutation = computed(() => (this.gender() === 'masculino' ? 'Dr.' : 'Dra.'));

  // Nombre limpio sin prefijo 'Dr.' o 'Dra.'
  cleanName = computed(() => {
    if (!this.isLoggedIn() || !this.currentUser()) {
      return '';
    }
    const raw = this.currentUser()!.name || '';
    return raw.replace(/^(dr\.|dra\.|doctor|doctora)\s+/i, '').trim();
  });

  // Nombre completo con el prefijo correcto. Si no ha iniciado sesión, es 'Invitado / Sin sesión'
  displayName = computed(() => {
    if (!this.isLoggedIn() || !this.currentUser()) {
      return 'Profesional Invitado';
    }
    return `${this.salutation()} ${this.cleanName()}`;
  });

  // Saludo para el Dashboard: 'Buen día, Dr./Dra. ...' o 'Bienvenido al Sistema Medick' si no hay sesión
  welcomeGreeting = computed(() => {
    if (!this.isLoggedIn() || !this.currentUser()) {
      return 'Bienvenido a la Estación Clínica Medick';
    }
    return `Buen día, ${this.displayName()}`;
  });

  // Especialidad médica
  displayRole = computed(() => {
    if (!this.isLoggedIn() || !this.currentUser()) {
      return 'Acceso sin autenticar';
    }
    return this.currentUser()!.role || 'Cardiología Clínica';
  });

  // Avatar SVG dinámico según el género
  displayAvatar = computed(() =>
    this.gender() === 'masculino'
      ? '/assets/doctor-male.svg'
      : '/assets/doctor-female.svg'
  );

  constructor() {
    if (this.isBrowser) {
      const savedUser = localStorage.getItem('medick_user');
      if (savedUser) {
        try {
          this.currentUser.set(JSON.parse(savedUser));
          this.isLoggedIn.set(true);
        } catch {
          localStorage.removeItem('medick_user');
        }
      }
    }
  }

  login(userData: {
    name: string;
    email?: string;
    role?: string;
    gender: Gender;
  }): void {
    const gender: Gender = userData.gender || 'femenino';
    const profile: UserProfile = {
      name:
        userData.name?.trim() ||
        (gender === 'masculino' ? 'Carlos Méndez' : 'Sarah Jenkins'),
      email: userData.email?.trim() || 'doctor@medick.com',
      role: userData.role?.trim() || 'Cardiología Clínica',
      gender,
      avatarUrl:
        gender === 'masculino'
          ? '/assets/doctor-male.svg'
          : '/assets/doctor-female.svg',
    };

    this.currentUser.set(profile);
    this.isLoggedIn.set(true);
    if (this.isBrowser) {
      localStorage.setItem('medick_user', JSON.stringify(profile));
    }
  }

  logout(): void {
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    if (this.isBrowser) {
      localStorage.removeItem('medick_user');
    }
  }
}
