import { TestBed } from '@angular/core/testing';
import { AuthError, DemoAuth, UnavailableAuth } from './auth';
import { AUTH_PORT } from './auth.token';

describe('auth ports', () => {
  it('UnavailableAuth (production before Firebase) rejects every sign-in and has no user', async () => {
    const auth = new UnavailableAuth();
    await expect(auth.signIn()).rejects.toMatchObject({ code: 'unavailable' });
    expect(auth.user()).toBeNull();
  });

  it('DemoAuth accepts only the demo credentials', async () => {
    const auth = new DemoAuth();
    await expect(auth.signIn('a@b.co', 'x')).rejects.toBeInstanceOf(AuthError);
    expect(auth.user()).toBeNull();
    await auth.signIn('demo@example.com', 'demo-1234');
    expect(auth.user()?.email).toBe('demo@example.com');
    await auth.signOut();
    expect(auth.user()).toBeNull();
  });

  it('uses the demo port in development (tests run in dev mode)', () => {
    expect(TestBed.inject(AUTH_PORT)).toBeInstanceOf(DemoAuth);
  });
});
