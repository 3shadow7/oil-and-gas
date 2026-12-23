import { signal } from '@angular/core';
import type { Auth } from 'firebase/auth';
import { AuthError, AuthErrorCode, AuthPort, AuthUser } from '../auth/auth';
import { getFirebaseApp } from './firebase-app';

/** يحوّل رمز خطأ Firebase إلى رمز نعرضه للمستخدم برسالة عربية. */
export function mapFirebaseAuthError(code: string | undefined): AuthErrorCode {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
    case 'auth/missing-password':
    case 'auth/user-disabled':
      return 'invalid-credentials';
    case 'auth/too-many-requests':
      return 'too-many-requests';
    case 'auth/network-request-failed':
      return 'network';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    case 'auth/unauthorized-domain':
      return 'unavailable';
    default:
      return 'unknown';
  }
}

/** الدخول الحقيقي عبر Firebase Authentication (بريد وكلمة مرور). */
export class FirebaseAuth implements AuthPort {
  private readonly current = signal<AuthUser | null>(null);
  readonly user = this.current.asReadonly();
  readonly ready: Promise<void>;
  private readonly auth: Promise<Auth>;

  constructor() {
    this.auth = this.init();
    // إن تعذّر تحميل Firebase تُعرف الحالة «غير مسجّل» بدل أن تعلق اللوحة
    this.ready = this.auth.then(
      () => undefined,
      () => undefined,
    );
  }

  private async init(): Promise<Auth> {
    const [app, mod] = await Promise.all([getFirebaseApp(), import('firebase/auth')]);
    // initializeAuth بلا «نافذة منبثقة/إعادة توجيه»: نحتاج البريد وكلمة المرور فقط، فتصغر الحزمة
    // ولا يُحمَّل أي سكربت أو إطار من Google عند فتح اللوحة.
    let auth: Auth;
    try {
      auth = mod.initializeAuth(app, { persistence: [mod.indexedDBLocalPersistence, mod.browserLocalPersistence] });
    } catch {
      auth = mod.getAuth(app); // مُهيَّأ من قبل
    }
    // يكتمل بعد أول إشعار بالحالة (بعد استعادة جلسة محفوظة إن وُجدت)
    await new Promise<void>((resolve) => {
      mod.onAuthStateChanged(
        auth,
        (u) => {
          this.current.set(u?.email ? { email: u.email } : null);
          resolve();
        },
        () => resolve(),
      );
    });
    return auth;
  }

  async signIn(email: string, password: string): Promise<void> {
    let auth: Auth;
    try {
      auth = await this.auth;
    } catch {
      throw new AuthError('network');
    }
    try {
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      const cred = await signInWithEmailAndPassword(auth, email, password);
      this.current.set(cred.user.email ? { email: cred.user.email } : null);
    } catch (e) {
      throw new AuthError(mapFirebaseAuthError((e as { code?: string }).code));
    }
  }

  async signOut(): Promise<void> {
    const auth = await this.auth.catch(() => null);
    if (auth) {
      const { signOut } = await import('firebase/auth');
      await signOut(auth);
    }
    this.current.set(null);
  }
}
