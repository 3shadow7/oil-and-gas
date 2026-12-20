import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AdminShell } from './admin-shell';

describe('AdminShell', () => {
  it('asks search engines not to index admin pages and removes the tag when it is left', async () => {
    await TestBed.configureTestingModule({ imports: [AdminShell], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(AdminShell);
    await fixture.whenStable();
    const meta = TestBed.inject(Meta);
    expect(meta.getTag('name="robots"')?.getAttribute('content')).toBe('noindex, nofollow');
    fixture.destroy();
    expect(meta.getTag('name="robots"')).toBeNull();
  });
});
