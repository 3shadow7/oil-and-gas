import { InjectionToken, Signal, signal } from '@angular/core';

export interface AuthUser {
  email: string;
}

export type AuthErrorCode = 'invalid-credentials' | 'too-many-requests' | 'network' | 'unavailable' | 'unknown';

export class AuthError extends Error {
  constructor(readonly code: AuthErrorCode) {
    super(code);
  }
}

/**
 * حدّ المصادقة بين اللوحة ومزوّدها. التنفيذ الحقيقي (Firebase Authentication) يُضاف
 * عند ربط المشروع، دون أي تغيير في صفحات اللوحة.
 */
export interface AuthPort {
  /** يكتمل حين تُعرف حالة الدخول (مثلاً بعد استعادة جلسة محفوظة). */
  readonly ready: Promise<void>;
  readonly user: Signal<AuthUser | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

/** الإنتاج قبل ربط Firebase: يرفض كل محاولة دخول. لا يوجد دخول تجريبي في البناء النهائي. */
export class UnavailableAuth implements AuthPort {
  readonly ready = Promise.resolve();
  readonly user = signal<AuthUser | null>(null).asReadonly();

  async signIn(): Promise<void> {
    throw new AuthError('unavailable');
  }

  async signOut(): Promise<void> {
    /* لا جلسة */
  }
}

/** للتطوير المحلي فقط (`npm start`)، ويُحذف من البناء النهائي. */
export class DemoAuth implements AuthPort {
  private readonly current = signal<AuthUser | null>(null);
  readonly ready = Promise.resolve();
  readonly user = this.current.asReadonly();

  async signIn(email: string, password: string): Promise<void> {
    if (email === 'demo@example.com' && password === 'demo-1234') {
      this.current.set({ email });
      return;
    }
    throw new AuthError('invalid-credentials');
  }

  async signOut(): Promise<void> {
    this.current.set(null);
  }
}

declare const ngDevMode: boolean | undefined;

export const AUTH_PORT = new InjectionToken<AuthPort>('AUTH_PORT', {
  providedIn: 'root',
  factory: () => (typeof ngDevMode !== 'undefined' && ngDevMode ? new DemoAuth() : new UnavailableAuth()),
});
