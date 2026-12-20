import { signal } from '@angular/core';
import { AuthError, AuthErrorCode, AuthPort, AuthUser } from './auth';

/** بديل للاختبارات فقط (لا يُستورد من كود التطبيق). */
export class FakeAuth implements AuthPort {
  private readonly current = signal<AuthUser | null>(null);
  readonly user = this.current.asReadonly();
  ready: Promise<void> = Promise.resolve();
  failWith: AuthErrorCode | null = null;
  signInCalls: [string, string][] = [];

  constructor(initial: AuthUser | null = null) {
    this.current.set(initial);
  }

  async signIn(email: string, password: string): Promise<void> {
    this.signInCalls.push([email, password]);
    if (this.failWith) throw new AuthError(this.failWith);
    this.current.set({ email });
  }

  async signOut(): Promise<void> {
    this.current.set(null);
  }
}
