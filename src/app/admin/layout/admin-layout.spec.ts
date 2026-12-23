import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AUTH_PORT } from '../auth/auth.token';
import { FakeAuth } from '../auth/auth.testing';
import { AdminLayout } from './admin-layout';

describe('AdminLayout', () => {
  async function open() {
    const auth = new FakeAuth({ email: 'editor@zog.ly' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/login', component: AdminLayout },
          { path: 'admin', component: AdminLayout },
        ]),
        { provide: AUTH_PORT, useValue: auth },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin', AdminLayout);
    return { auth, harness, el: harness.routeNativeElement as HTMLElement };
  }

  it('shows the signed-in email and a navigation with news and a link back to the site', async () => {
    const { el } = await open();
    expect(el.querySelector('.bar__email')?.textContent).toContain('editor@zog.ly');
    const links = Array.from(el.querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/admin', '/']);
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('لوحة التحكم');
  });

  it('signs out and goes to the login page', async () => {
    const { auth, harness, el } = await open();
    el.querySelector<HTMLButtonElement>('.bar__user button')!.click();
    await harness.fixture.whenStable();
    expect(auth.user()).toBeNull();
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  });
});
