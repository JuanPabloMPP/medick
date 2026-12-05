import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

/**
 * Servicio centralizado para la conexión con Supabase.
 * Configura la persistencia de sesión únicamente en el navegador para compatibilidad con SSR.
 */
@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly client: SupabaseClient;

  constructor() {
    const isBrowser = isPlatformBrowser(this.platformId);

    this.client = createClient(environment.supabaseUrl, environment.supabaseKey, {
      auth: {
        persistSession: isBrowser,
        autoRefreshToken: isBrowser,
      },
    });
  }
}
