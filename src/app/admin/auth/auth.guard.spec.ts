import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AUTH_PORT } from './auth.token';
import { authGuard, loggedOutGuard } from './auth.guard';
import { FakeAuth } from './auth.testing';

function run(guard: typeof authGuard, url: string) {
  return TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  ) as Promise<boolean | UrlTree>;
}

describe('guards', () => {
  function setup(auth: FakeAuth) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AUTH_PORT, useValue: auth }],
    });
  }

  it('authGuard sends a visitor to the login page and remembers where they wanted to go', async () => {
    setup(new FakeAuth());
    const result = (await run(authGuard, '/admin/news')) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/admin/login?returnUrl=%2Fadmin%2Fnews');
  });

  it('authGuard lets a signed-in admin through', async () => {
    setup(new FakeAuth({ email: 'a@zog.ly' }));
    expect(await run(authGuard, '/admin')).toBe(true);
  });

  it('authGuard waits until the auth state is known', async () => {
    const auth = new FakeAuth({ email: 'a@zog.ly' });
    let release!: () => void;
    auth.ready = new Promise<void>((r) => (release = r));
    setup(auth);
    let done = false;
    const pending = run(authGuard, '/admin').then((v) => ((done = true), v));
    await Promise.resolve();
    expect(done).toBe(false);
    release();
    expect(await pending).toBe(true);
  });

  it('loggedOutGuard bounces a signed-in admin from the login page to the panel', async () => {
    setup(new FakeAuth({ email: 'a@zog.ly' }));
    const result = (await run(loggedOutGuard, '/admin/login')) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/admin');
  });

  it('loggedOutGuard shows the login page to a visitor', async () => {
    setup(new FakeAuth());
    expect(await run(loggedOutGuard, '/admin/login')).toBe(true);
  });
});
