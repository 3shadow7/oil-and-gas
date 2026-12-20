import { Routes } from '@angular/router';
import { ADMIN_ROUTES } from './admin/admin.routes';
import { DEPARTMENTS } from './core/content';

export const routes: Routes = [
  {
    path: '',
    title: 'معهد الزاوية العالي لعلوم وتقنيات النفط والغاز',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'about',
    title: 'عن المعهد | معهد الزاوية العالي',
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
  },
  {
    path: 'contact',
    title: 'التواصل | معهد الزاوية العالي',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage),
  },
  {
    path: 'admission',
    title: 'القبول والتسجيل | معهد الزاوية العالي',
    loadComponent: () => import('./pages/admission/admission').then((m) => m.AdmissionPage),
  },
  {
    path: 'departments/:id',
    // معرّف غير معروف يسقط إلى صفحة 404
    canMatch: [(_route, segments) => DEPARTMENTS.some((d) => d.id === segments[1]?.path)],
    title: (route) => {
      const name = DEPARTMENTS.find((d) => d.id === route.paramMap.get('id'))?.name;
      return `${name} | معهد الزاوية العالي`;
    },
    loadComponent: () => import('./pages/department/department').then((m) => m.DepartmentPage),
  },
  {
    path: 'components',
    title: 'مراجعة المكونات',
    loadComponent: () => import('./pages/components/components').then((m) => m.Components),
  },
  {
    path: 'admin',
    children: ADMIN_ROUTES,
  },
  {
    path: '**',
    title: 'الصفحة غير موجودة',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
