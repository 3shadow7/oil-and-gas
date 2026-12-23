import { Page } from '@playwright/test';

export type FirebaseMode = 'ok' | 'invalid' | 'too-many' | 'offline';

const b64url = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

/** رمز JWT شكلي (الـ SDK لا يتحقق من التوقيع) صالح ساعة، للاختبارات فقط. */
export function fakeIdToken(email: string): string {
  const now = Math.floor(Date.now() / 1000);
  return [
    b64url({ alg: 'RS256', kid: 'test', typ: 'JWT' }),
    b64url({
      iss: 'https://securetoken.google.com/zog-institute',
      aud: 'zog-institute',
      auth_time: now,
      user_id: 'u1',
      sub: 'u1',
      iat: now,
      exp: now + 3600,
      email,
      email_verified: false,
      firebase: { identities: { email: [email] }, sign_in_provider: 'password' },
    }),
    'sig',
  ].join('.');
}

/**
 * يعترض كل طلبات Google (Firebase Auth) في الاختبار، فلا يصل شيء إلى مشروعك الحقيقي ولا نحتاج إنترنت.
 * يعيد عدّاد الطلبات التي لم تكن متوقعة.
 */
export async function mockFirebase(page: Page, mode: FirebaseMode, email = 'admin@zog.test') {
  const unexpected: string[] = [];
  await page.route(/googleapis\.com|firebaseapp\.com|gstatic\.com|apis\.google\.com/, async (route) => {
    const url = route.request().url();
    const json = (status: number, body: unknown) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const err = (message: string) => json(400, { error: { code: 400, message, errors: [{ message, domain: 'global', reason: 'invalid' }] } });

    if (url.includes('recaptchaConfig')) return json(200, { recaptchaEnforcementState: [{ provider: 'EMAIL_PASSWORD_PROVIDER', enforcementState: 'OFF' }] });
    if (url.includes('accounts:signInWithPassword')) {
      if (mode === 'offline') return route.abort('failed');
      if (mode === 'invalid') return err('INVALID_LOGIN_CREDENTIALS');
      if (mode === 'too-many') return err('TOO_MANY_ATTEMPTS_TRY_LATER');
      return json(200, { kind: 'identitytoolkit#VerifyPasswordResponse', localId: 'u1', email, displayName: '', idToken: fakeIdToken(email), registered: true, refreshToken: 'refresh', expiresIn: '3600' });
    }
    if (url.includes('accounts:lookup')) {
      return json(200, { users: [{ localId: 'u1', email, emailVerified: false, providerUserInfo: [{ providerId: 'password', email, federatedId: email, rawId: email }], validSince: '0', lastLoginAt: String(Date.now()), createdAt: String(Date.now()) }] });
    }
    if (url.includes('securetoken.googleapis.com')) {
      const t = fakeIdToken(email);
      return json(200, { access_token: t, id_token: t, expires_in: '3600', token_type: 'Bearer', refresh_token: 'refresh', user_id: 'u1', project_id: '134402563404' });
    }
    unexpected.push(url);
    return json(400, { error: { code: 400, message: 'UNEXPECTED_IN_TEST' } });
  });
  return unexpected;
}
