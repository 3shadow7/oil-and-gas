import type { FirebaseApp } from 'firebase/app';
import { FIREBASE_CONFIG } from './firebase.config';

let appPromise: Promise<FirebaseApp> | null = null;

/**
 * يحمّل Firebase عند الحاجة فقط (حزمة اللوحة، لا الموقع العام) ويهيّئ التطبيق مرة واحدة.
 * إن فشل التحميل (مثلاً انقطع الإنترنت) لا يُخزَّن الفشل، فتنجح المحاولة التالية دون إعادة تحميل الصفحة.
 */
export function getFirebaseApp(): Promise<FirebaseApp> {
  if (!appPromise) {
    appPromise = import('firebase/app')
      .then(({ getApp, getApps, initializeApp }) => (getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG)))
      .catch((e) => {
        appPromise = null;
        throw e;
      });
  }
  return appPromise;
}
