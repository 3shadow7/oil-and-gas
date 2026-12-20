import { RenderMode, ServerRoute } from '@angular/ssr';
import { DEPARTMENTS } from './core/content';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'departments/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => DEPARTMENTS.map((d) => ({ id: d.id })),
  },
  // اللوحة تُرسم في المتصفح فقط (لا توليد مسبق ولا خادم)
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
