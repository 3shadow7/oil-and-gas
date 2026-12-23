import { InjectionToken } from '@angular/core';
import { FIREBASE_CONFIG } from '../firebase/firebase.config';
import { FirebaseAuth } from '../firebase/firebase-auth';
import { AuthPort, DemoAuth, UnavailableAuth } from './auth';

declare const ngDevMode: boolean | undefined;

/**
 * المنفّذ المستعمل للدخول:
 * - التطوير المحلي (`npm start`): دخول تجريبي، ويُحذف من البناء النهائي.
 * - الإنتاج: Firebase Authentication، أو رفض كل دخول إن غابت الإعدادات.
 */
export const AUTH_PORT = new InjectionToken<AuthPort>('AUTH_PORT', {
  providedIn: 'root',
  factory: () => {
    if (typeof ngDevMode !== 'undefined' && ngDevMode) return new DemoAuth();
    return FIREBASE_CONFIG.apiKey ? new FirebaseAuth() : new UnavailableAuth();
  },
});
