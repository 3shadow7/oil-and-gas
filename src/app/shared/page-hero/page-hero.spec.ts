import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageHero } from './page-hero';

@Component({
  imports: [PageHero],
  template: `
    <app-page-hero title="عنوان" backLabel="رجوع" backFragment="x" lead="سطر تمهيدي">
      <span badge class="badge">وسم</span>
    </app-page-hero>
  `,
})
class Host {}

describe('PageHero', () => {
  it('shows title, back link, projected badge and lead', async () => {
    await TestBed.configureTestingModule({ imports: [Host], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('عنوان');
    expect(el.querySelector('.page-hero__back')?.textContent).toBe('رجوع');
    expect(el.querySelector('.page-hero__back')?.getAttribute('href')).toBe('/#x');
    expect(el.querySelector('.page-hero__title .badge')?.textContent).toBe('وسم');
    expect(el.querySelector('.page-hero__lead')?.textContent).toBe('سطر تمهيدي');
  });

  it('omits the lead paragraph when none is given', async () => {
    await TestBed.configureTestingModule({ imports: [PageHero], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(PageHero);
    fixture.componentRef.setInput('title', 'ع');
    fixture.componentRef.setInput('backLabel', 'ر');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.page-hero__lead')).toBeNull();
  });
});
