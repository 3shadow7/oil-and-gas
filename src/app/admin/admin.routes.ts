import { Routes } from '@angular/router';
import { lazyGuard } from '../core/lazy-guard';

/**
 * مسارات اللوحة. كل ما فيها كسول (مكونات وحرّاس) حتى لا يتحمّل زوار الموقع شيئاً منها.
 * لا تضع هنا استيراداً ثابتاً لكود اللوحة.
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-shell').then((m) => m.AdminShell),
    children: [
      {
        path: 'login',
        title: 'تسجيل الدخول | لوحة التحكم',
        canActivate: [lazyGuard(() => import('./auth/auth.guard').then((m) => m.loggedOutGuard))],
        loadComponent: () => import('./pages/login/login').then((m) => m.AdminLogin),
      },
      {
        path: '',
        canActivate: [lazyGuard(() => import('./auth/auth.guard').then((m) => m.authGuard))],
        loadComponent: () => import('./layout/admin-layout').then((m) => m.AdminLayout),
        children: [
          {
            path: '',
            title: 'لوحة التحكم | معهد الزاوية العالي',
            loadComponent: () => import('./pages/news/admin-news').then((m) => m.AdminNews),
          },
        ],
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
