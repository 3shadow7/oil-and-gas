import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('shows the official logo with alt text and five nav links', async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector('img.brand__logo');
    expect(logo?.getAttribute('srcset')).toContain('assets/logo-200.png 200w');
    expect(logo?.getAttribute('srcset')).toContain('assets/logo.png 378w');
    expect(logo?.getAttribute('alt')).toBe('شعار معهد الزاوية العالي');
    expect(el.querySelectorAll('nav a').length).toBe(5);
    const hrefs = Array.from(el.querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/about');
    expect(hrefs).toContain('/contact');
    expect(hrefs).toContain('/admission');
    expect(hrefs).toContain('/#departments');
  });

  describe('mobile menu', () => {
    async function create() {
      await TestBed.configureTestingModule({
        imports: [SiteHeader],
        providers: [provideRouter([])],
      }).compileComponents();
      const fixture = TestBed.createComponent(SiteHeader);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      return {
        fixture,
        button: el.querySelector('button.menu-btn') as HTMLButtonElement,
        nav: el.querySelector('nav') as HTMLElement,
      };
    }

    it('starts closed and toggles with the button', async () => {
      const { fixture, button, nav } = await create();
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.getAttribute('aria-controls')).toBe('site-nav');
      expect(nav.classList.contains('nav--open')).toBe(false);
      button.click();
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(nav.classList.contains('nav--open')).toBe(true);
      button.click();
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('closes on Escape and returns focus to the button', async () => {
      const { fixture, button } = await create();
      button.click();
      await fixture.whenStable();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('closes after a nav link is clicked', async () => {
      const { fixture, button, nav } = await create();
      button.click();
      await fixture.whenStable();
      (nav.querySelector('a[href="/#departments"]') as HTMLAnchorElement).click();
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });
  });
});
