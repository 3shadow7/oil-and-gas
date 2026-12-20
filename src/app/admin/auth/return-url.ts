/** يقبل مساراً داخل /admin فقط، حتى لا يُستغل returnUrl للتحويل إلى موقع آخر. */
export function safeReturnUrl(url: string | null | undefined): string {
  if (typeof url === 'string' && /^\/admin(\/|\?|#|$)/.test(url) && !url.startsWith('//')) {
    return url;
  }
  return '/admin';
}
