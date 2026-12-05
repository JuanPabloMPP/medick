import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

export type Gender = 'femenino' | 'masculino';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: string;
  gender: Gender;
  avatarUrl?: string;
}

export interface AuthActionResult {
  ok: boolean;
  message?: string;
  needsEmailConfirmation?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly supabase = inject(SupabaseService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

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

  // Nombre completo con el prefijo correcto
  displayName = computed(() => {
    if (!this.isLoggedIn() || !this.currentUser()) {
      return 'Profesional Invitado';
    }
    return `${this.salutation()} ${this.cleanName()}`;
  });

  // Saludo para el Dashboard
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
      void this.restoreSession();

      this.supabase.client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT' || !session?.user) {
          this.clearLocalState();
          return;
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          void this.syncProfileFromUser(session.user);
        }
      });
    }
  }

  private async restoreSession(): Promise<void> {
    const { data, error } = await this.supabase.client.auth.getSession();
    if (error || !data.session?.user) {
      this.clearLocalState();
      return;
    }
    await this.syncProfileFromUser(data.session.user);
  }

  private async syncProfileFromUser(
    user: User,
    fallback?: { name?: string; role?: string; gender?: Gender }
  ): Promise<void> {
    const { data: existingProfile } = await this.supabase.client
      .from('profiles')
      .select('id, name, email, role, gender, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    if (existingProfile) {
      const gender: Gender = existingProfile.gender === 'masculino' ? 'masculino' : 'femenino';
      this.setAuthenticatedProfile({
        id: existingProfile.id,
        name: existingProfile.name,
        email: existingProfile.email,
        role: existingProfile.role,
        gender,
        avatarUrl: existingProfile.avatar_url ?? this.avatarForGender(gender),
      });
      return;
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const rawGender = fallback?.gender ?? (meta['gender'] === 'masculino' ? 'masculino' : 'femenino');
    const gender: Gender = rawGender === 'masculino' ? 'masculino' : 'femenino';
    const name =
      fallback?.name?.trim() ||
      (typeof meta['name'] === 'string' && meta['name'].trim()) ||
      user.email?.split('@')[0] ||
      'Médico Medick';
    const role =
      fallback?.role?.trim() ||
      (typeof meta['role'] === 'string' && meta['role'].trim()) ||
      'Cardiología Clínica';
    const avatarUrl = this.avatarForGender(gender);

    const newProfile = {
      id: user.id,
      name,
      email: user.email ?? '',
      role,
      gender,
      avatar_url: avatarUrl,
    };

    await this.supabase.client.from('profiles').upsert(newProfile, { onConflict: 'id' });

    this.setAuthenticatedProfile({
      id: user.id,
      name,
      email: user.email ?? '',
      role,
      gender,
      avatarUrl,
    });
  }

  async loginWithEmail(params: {
    email: string;
    password: string;
    fallbackName?: string;
    fallbackRole?: string;
    fallbackGender?: Gender;
  }): Promise<AuthActionResult> {
    const { data, error } = await this.supabase.client.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        message: this.translateAuthError(error?.message),
      };
    }

    await this.syncProfileFromUser(data.user, {
      name: params.fallbackName,
      role: params.fallbackRole,
      gender: params.fallbackGender,
    });

    return { ok: true };
  }

  async registerWithEmail(params: {
    name: string;
    email: string;
    password: string;
    role: string;
    gender: Gender;
  }): Promise<AuthActionResult> {
    const gender: Gender = params.gender === 'masculino' ? 'masculino' : 'femenino';
    const cleanName = params.name.trim();
    const cleanRole = params.role.trim() || 'Cardiología Clínica';
    const cleanEmail = params.email.trim();

    const { data, error } = await this.supabase.client.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: {
        data: {
          name: cleanName,
          role: cleanRole,
          gender,
        },
      },
    });

    if (error) {
      return {
        ok: false,
        message: this.translateAuthError(error.message),
      };
    }

    if (data.session?.user) {
      await this.syncProfileFromUser(data.session.user, {
        name: cleanName,
        role: cleanRole,
        gender,
      });
      return { ok: true };
    }

    return {
      ok: true,
      needsEmailConfirmation: true,
      message: 'Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.',
    };
  }

  async logout(): Promise<void> {
    await this.supabase.client.auth.signOut();
    this.clearLocalState();
  }

  private setAuthenticatedProfile(profile: UserProfile): void {
    this.currentUser.set(profile);
    this.isLoggedIn.set(true);
    if (this.isBrowser) {
      localStorage.removeItem('medick_user');
    }
  }

  private clearLocalState(): void {
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    if (this.isBrowser) {
      localStorage.removeItem('medick_user');
    }
  }

  private avatarForGender(gender: Gender): string {
    return gender === 'masculino' ? '/assets/doctor-male.svg' : '/assets/doctor-female.svg';
  }

  private translateAuthError(message?: string): string {
    if (!message) {
      return 'No se pudo completar la autenticación. Intenta nuevamente.';
    }
    const lower = message.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'Correo o contraseña incorrectos.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
    }
    if (lower.includes('user already registered')) {
      return 'Este correo ya está registrado. Cambia a "Iniciar Sesión".';
    }
    if (lower.includes('password should be at least')) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (lower.includes('unable to validate email address')) {
      return 'Ingresa un correo electrónico válido.';
    }
    return message;
  }
}
