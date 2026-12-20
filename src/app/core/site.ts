import { DestroyRef, effect, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

/** وصف الموقع الافتراضي. يجب أن يطابق وسم description في `src/index.html` (يفحصه اختبار E2E). */
export const SITE_DESCRIPTION =
  'الموقع الرسمي لمعهد الزاوية العالي لعلوم وتقنيات النفط والغاز: الأقسام، القبول، الأخبار والتواصل.';

/**
 * يضبط وسم description للصفحة الحالية، ويعيد وصف الموقع عند مغادرتها.
 * يُستدعى من سياق حقن (constructor).
 */
export function usePageDescription(text: () => string): void {
  const meta = inject(Meta);
  effect(() => meta.updateTag({ name: 'description', content: text() }));
  inject(DestroyRef).onDestroy(() => meta.updateTag({ name: 'description', content: SITE_DESCRIPTION }));
}

/** يطلب من محركات البحث ألا تفهرس الصفحة ولا تتبع روابطها، ويزيل الوسم عند مغادرتها. */
export function useNoIndex(): void {
  const meta = inject(Meta);
  const tag = meta.addTag({ name: 'robots', content: 'noindex, nofollow' }, true);
  inject(DestroyRef).onDestroy(() => {
    if (tag) meta.removeTagElement(tag);
  });
}
