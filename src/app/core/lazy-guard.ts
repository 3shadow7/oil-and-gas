import { EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { firstValueFrom, isObservable } from 'rxjs';

/**
 * يحمّل حارساً عند الحاجة فقط، فلا يدخل كوده في الحزمة الرئيسية.
 * (الحقن يجب أن يتم قبل الانتظار، ولذلك نلتقط الـ injector أولاً ونشغّل الحارس داخله.)
 */
export function lazyGuard(load: () => Promise<CanActivateFn>): CanActivateFn {
  return async (route, state) => {
    const injector = inject(EnvironmentInjector);
    const guard = await load();
    const result = runInInjectionContext(injector, () => guard(route, state));
    return isObservable(result) ? firstValueFrom(result) : result;
  };
}
