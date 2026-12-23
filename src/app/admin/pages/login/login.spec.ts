import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthErrorCode } from '../../auth/auth';
import { AUTH_PORT } from '../../auth/auth.token';
import { FakeAuth } from '../../auth/auth.testing';
import { AdminLogin } from './login';

describe('AdminLogin', () => {
  let auth: FakeAuth;
  let harness: RouterTestingHarness;
  let el: HTMLElement;

  async function open(url = '/admin/login') {
    auth = new FakeAuth();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/login', component: AdminLogin },
          { path: 'admin', children: [], component: AdminLogin },
          { path: 'admin/news', component: AdminLogin },
        ]),
        { provide: AUTH_PORT, useValue: auth },
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, AdminLogin);
    el = harness.routeNativeElement as HTMLElement;
  }

  async function fillAndSubmit(email: string, password: string) {
    const [e, p] = [el.querySelector<HTMLInputElement>('#email')!, el.querySelector<HTMLInputElement>('#password')!];
    e.value = email;
    e.dispatchEvent(new Event('input'));
    p.value = password;
    p.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  it('has labelled email and password fields and a submit button', async () => {
    await open();
    expect(el.querySelector('h1')?.textContent).toContain('تسجيل الدخول');
    expect(el.querySelector('label[for="email"]')?.textContent).toContain('البريد الإلكتروني');
    expect(el.querySelector('label[for="password"]')?.textContent).toContain('كلمة المرور');
    expect(el.querySelector('#email')?.getAttribute('autocomplete')).toBe('username');
    expect(el.querySelector('#password')?.getAttribute('autocomplete')).toBe('current-password');
    expect(el.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('shows required errors and focuses the first invalid field when submitted empty', async () => {
    await open();
    await fillAndSubmit('', '');
    expect(el.querySelector('#email-error')?.textContent).toContain('مطلوب');
    expect(el.querySelector('#password-error')?.textContent).toContain('مطلوب');
    expect(el.querySelector('#email')?.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement?.id).toBe('email');
    expect(auth.signInCalls).toEqual([]);
  });

  it('focuses the password field when only the password is missing', async () => {
    await open();
    await fillAndSubmit('a@zog.ly', '');
    expect(el.querySelector('#email-error')).toBeNull();
    expect(el.querySelector('#password-error')).toBeTruthy();
    expect(document.activeElement?.id).toBe('password');
  });

  it('rejects a malformed email', async () => {
    await open();
    await fillAndSubmit('not-an-email', 'x');
    expect(el.querySelector('#email-error')?.textContent).toContain('بريداً إلكترونياً صحيحاً');
    expect(auth.signInCalls).toEqual([]);
  });

  const messages: Record<AuthErrorCode, string> = {
    'invalid-credentials': 'غير صحيحة',
    'too-many-requests': 'محاولات كثيرة',
    network: 'تعذّر الاتصال',
    unavailable: 'غير مفعّل بعد',
    unknown: 'خطأ غير متوقع',
  };
  for (const [code, text] of Object.entries(messages)) {
    it(`shows a clear Arabic message for "${code}" in a live alert`, async () => {
      await open();
      auth.failWith = code as AuthErrorCode;
      await fillAndSubmit('a@zog.ly', 'secret');
      const alert = el.querySelector('[role="alert"]');
      expect(alert?.textContent).toContain(text);
    });
  }

  it('signs in and goes to the panel', async () => {
    await open();
    await fillAndSubmit('  a@zog.ly ', 'secret');
    expect(auth.signInCalls).toEqual([['a@zog.ly', 'secret']]);
    expect(TestBed.inject(Router).url).toBe('/admin');
  });

  it('returns to the page the visitor wanted, but only inside /admin', async () => {
    await open('/admin/login?returnUrl=%2Fadmin%2Fnews');
    await fillAndSubmit('a@zog.ly', 'secret');
    expect(TestBed.inject(Router).url).toBe('/admin/news');
  });

  it('ignores a returnUrl that points outside /admin', async () => {
    await open('/admin/login?returnUrl=https%3A%2F%2Fevil.example');
    await fillAndSubmit('a@zog.ly', 'secret');
    expect(TestBed.inject(Router).url).toBe('/admin');
  });
});
