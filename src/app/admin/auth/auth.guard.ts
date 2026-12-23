import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AUTH_PORT } from './auth.token';

// ملاحظة: الحقن (inject) يجب أن يسبق أي await، فبعد الانتظار يضيع سياق الحقن.

/** يمنع فتح اللوحة دون دخول، ويحوّل إلى صفحة الدخول مع العودة بعدها. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AUTH_PORT);
  const router = inject(Router);
  await auth.ready;
  if (auth.user()) return true;
  return router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: state.url } });
};

/** صفحة الدخول لمن هو داخل أصلاً تحوّله إلى اللوحة. */
export const loggedOutGuard: CanActivateFn = async () => {
  const auth = inject(AUTH_PORT);
  const router = inject(Router);
  await auth.ready;
  return auth.user() ? router.createUrlTree(['/admin']) : true;
};
